import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAccount } from 'wagmi'

// Shared localStorage key — Landing writes it, Dashboard reads it
export const REF_STORAGE_KEY = 'rankup_ref'

const modules = [
  {
    id: 'A', tag: 'Module A', color: 'from-pink-500/20 to-pink-700/5', border: 'border-pink-500/20',
    accent: 'text-pink-300', icon: '◎', title: 'Referral Bonus', pct: '10%', pctColor: 'text-pink-300',
    desc: 'Earn 10% of every direct referral subscription. Credited instantly to your wallet balance — no qualification required.',
    stats: [['Pool', '10% of subscription'], ['Recipient', 'Direct sponsor only'], ['Qualification', 'None required'], ['If capped', 'Forfeited (not compressed)']],
  },
  {
    id: 'B', tag: 'Module B', color: 'from-ocean-500/20 to-ocean-700/5', border: 'border-ocean-500/20',
    accent: 'text-ocean-300', icon: '⬡', title: 'Unilevel Network', pct: '10%', pctColor: 'text-ocean-300',
    desc: 'Earn 1% per slot across 10 upline levels (slots 1–10). Bonuses accumulate in your unilevel balance and are claimed separately via Collect tab.',
    stats: [['Pool', '10% → 10 slots × 1%'], ['Slots', '1 through 10'], ['Slot 1', 'Always qualified (any personal equity)'], ['Slots 2+', 'directRefVol × 500 / personalVol ≥ slot × 100']],
  },
  {
    id: 'C', tag: 'Module C', color: 'from-amber-500/20 to-amber-700/5', border: 'border-amber-500/20',
    accent: 'text-amber-300', icon: '★', title: 'Leadership Bonus', pct: '5%', pctColor: 'text-amber-300',
    desc: 'Override bonuses for ranked leaders. Accumulate in your leadership balance and are claimed separately via Collect tab. Rank is active for 30 days (ACTIVE_PERIOD) from qualification.',
    stats: [['Max Pool', '5% of subscription'], ['Rank 1', '2% — closest override only'], ['Rank 2 (R0 line)', '5%'], ['Rank 2 (R1 line)', '3%']],
  },
  {
    id: 'D', tag: 'Module D', color: 'from-emerald-500/20 to-emerald-700/5', border: 'border-emerald-500/20',
    accent: 'text-emerald-300', icon: '◇', title: 'Passive Rewards', pct: '0.5%–10%', pctColor: 'text-emerald-300',
    desc: 'Daily passive income on your active equity. Rate scales with your direct referral volume relative to personal equity. Build your referral base to unlock a higher daily rate.',
    stats: [['Floor Rate', '0.5% / day (no referrals)'], ['Ceiling Rate', '10% / day (high referral activity)'], ['Rate Formula', 'directRefVol × 500 / personalVolume'], ['Claim interval', '24-hour minimum']],
  },
]

function ModuleCard({ m }) {
  return (
    <div className={`rounded-2xl border ${m.border} bg-gradient-to-b ${m.color} p-6 relative overflow-hidden flex flex-col`}>
      <div className="absolute top-4 right-4 text-4xl opacity-15">{m.icon}</div>
      <div className="flex items-center gap-2 mb-3">
        <span className={`text-xs font-bold uppercase tracking-widest ${m.accent} font-mono`}>{m.tag}</span>
      </div>
      <div className={`text-4xl font-extrabold font-mono ${m.pctColor} mb-2`}>{m.pct}</div>
      <h3 className="text-lg font-bold text-white mb-2">{m.title}</h3>
      <p className="text-sm text-ocean-300/60 leading-relaxed mb-5 flex-1">{m.desc}</p>
      <div className="space-y-1.5">
        {m.stats.map(([l, v]) => (
          <div key={l} className="flex justify-between text-xs">
            <span className="text-ocean-300/45">{l}</span>
            <span className="font-mono text-ocean-200/70">{v}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Landing() {
  const navigate       = useNavigate()
  const { isConnected } = useAccount()

  // Capture ?ref=0x... immediately when the landing page loads.
  // Persisted to localStorage so it survives the navigate('/dashboard') call,
  // which strips query params from the URL.
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get('ref')
    if (ref && /^0x[0-9a-fA-F]{40}$/.test(ref)) {
      localStorage.setItem(REF_STORAGE_KEY, ref)
    }
  }, [])

  return (
    <div className="pt-16 overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center justify-center bg-grid">
        <div className="orb w-[600px] h-72 bg-ocean-500/15 top-0 left-1/2 -translate-x-1/2 rounded-[50%]" />
        <div className="orb w-64  h-64 bg-navy-400/10 bottom-24 left-8" />
        <div className="orb w-56  h-56 bg-emerald-600/08 bottom-16 right-8" />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-ocean-500/30 text-ocean-300 text-xs font-semibold uppercase tracking-widest mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            On-Chain Compensation · Battle Tested Rewards
          </div>

          <h1 className="text-5xl sm:text-7xl font-extrabold text-white leading-[1.05] mb-6" style={{ letterSpacing: '-0.03em' }}>
            rank<span className="text-ocean-400">Up</span>
          </h1>

          <p className="text-xl font-medium text-ocean-300/70 mb-2">Four-Module Web3 Reward System</p>
          <p className="text-base text-ocean-200/50 max-w-2xl mx-auto mb-10 leading-relaxed">
            Referral, Unilevel Network, Leadership Override, and Daily Passive Rewards — all running transparently on-chain with USDT on BNB Smart Chain.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <button onClick={() => navigate('/dashboard')} className="btn-ocean px-8 py-4 rounded-2xl font-bold text-white text-base w-full sm:w-auto">
              {isConnected ? 'Open Dashboard →' : 'Launch App →'}
            </button>
            <a href="#modules" className="px-8 py-4 rounded-2xl font-bold text-ocean-300 border border-ocean-500/30 hover:bg-ocean-500/10 transition-all text-base w-full sm:w-auto text-center">
              Learn More ↓
            </a>
          </div>

          {/* Payout pills */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { c: 'bg-pink-500/15 text-pink-300 border-pink-500/25',     v: '10% Referral' },
              { c: 'bg-ocean-500/15 text-ocean-300 border-ocean-500/25',  v: '10% Unilevel' },
              { c: 'bg-amber-500/15 text-amber-300 border-amber-500/25',  v: '5% Leadership' },
              { c: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25', v: 'Up to 10%/day Passive' },
              { c: 'bg-navy-600/40  text-ocean-200 border-navy-500/30',   v: '25% Network Max/Sale' },
            ].map(({ c, v }) => (
              <span key={v} className={`px-4 py-2 rounded-full text-xs font-bold border ${c} font-mono`}>{v}</span>
            ))}
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce opacity-30">
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" className="text-ocean-400">
            <path d="M10 3v14M4 13l6 6 6-6"/>
          </svg>
        </div>
      </section>

      {/* ── FOUR MODULES ── */}
      <section id="modules" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-ocean-400 mb-3 block font-mono">Four Earning Streams</span>
            <h2 className="text-4xl font-extrabold text-white" style={{ letterSpacing: '-0.02em' }}>Every Sale. Every Day.</h2>
            <p className="mt-3 text-ocean-300/60 max-w-xl mx-auto text-sm">Network bonuses trigger on every subscription. Passive rewards accrue daily and are claimable any time.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {modules.map((m) => <ModuleCard key={m.id} m={m} />)}
          </div>
        </div>
      </section>

      {/* ── PASSIVE REWARDS DEEP-DIVE ── */}
      <section className="py-20 px-6 bg-navy-900/40">
        <div className="max-w-5xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-3 block font-mono">Module D — Passive Rewards</span>
              <h2 className="text-3xl font-extrabold text-white mb-4" style={{ letterSpacing: '-0.02em' }}>Daily Income, Driven by Your Network</h2>
              <p className="text-ocean-300/60 leading-relaxed mb-5 text-sm">
                Every subscription adds an equity tranche. Your daily rate —{' '}
                <strong className="text-ocean-200">0.5% to 10% per day</strong> — scales with your{' '}
                <strong className="text-emerald-300">direct referral volume</strong> relative to your personal equity.
                The more your referrals subscribe, the higher your passive rate.
              </p>
              <div className="mb-5 space-y-2 text-sm">
                {[
                  ['Rate Numerator',    'directReferralVolume — total 10% pool credited from direct referrals'],
                  ['Rate Denominator',  'personalVolume — your own subscription equity base'],
                  ['0.5% / day floor', 'No referrals yet, or new member → always earns minimum'],
                  ['10% / day ceiling','High referral activity relative to personal equity → maximum rate'],
                ].map(([t, d]) => (
                  <div key={t} className="flex gap-2 text-sm">
                    <span className="text-emerald-400/70 mt-0.5 flex-shrink-0">→</span>
                    <span><strong className="text-ocean-200">{t}:</strong>{' '}
                    <span className="text-ocean-300/55">{d}</span></span>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                {[
                  ['New Member',    '0 ref vol · 100 personal vol',   '0.5% / day', 'text-ocean-300'],
                  ['1 Referral',    '10 ref vol · 100 personal vol',  '0.5% / day', 'text-ocean-300'],
                  ['Growing',       '50 ref vol · 100 personal vol',  '2.5% / day', 'text-amber-300'],
                  ['Active Earner', '200 ref vol · 100 personal vol', '10% / day',  'text-red-300'],
                ].map(([label, example, rate, rateColor]) => (
                  <div key={label} className="flex items-center gap-4 p-3 glass rounded-xl">
                    <div className="flex-1">
                      <div className="text-sm font-medium text-ocean-200">{label}</div>
                      <div className="text-xs font-mono text-ocean-300/35">{example}</div>
                    </div>
                    <div className={`text-lg font-extrabold font-mono flex-shrink-0 ${rateColor}`}>{rate}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass rounded-2xl p-6 border border-emerald-500/20">
              <div className="text-xs font-mono text-ocean-400/60 mb-4">PASSIVE RATE FORMULA (on-chain)</div>
              <div className="bg-navy-800/60 rounded-xl p-4 font-mono text-xs leading-loose mb-5">
                <div className="text-ocean-300/50 mb-1">// Rate (basis points, 1 bps = 0.01%)</div>
                <span className="text-emerald-300">rateBps</span>
                <span className="text-ocean-200"> = clamp(</span><br/>
                <span className="text-ocean-200">&nbsp;&nbsp;</span>
                <span className="text-cyan-300">directReferralVolume</span>
                <span className="text-ocean-200"> × </span>
                <span className="text-amber-300">500</span>
                <span className="text-ocean-200"> / </span>
                <span className="text-ocean-300">personalVolume</span>
                <span className="text-ocean-200">,</span><br/>
                <span className="text-ocean-200">&nbsp;&nbsp;</span>
                <span className="text-ocean-400">floor: </span>
                <span className="text-ocean-300">50</span>
                <span className="text-ocean-400">,  ceil: </span>
                <span className="text-red-300">1000</span>
                <span className="text-ocean-200">)</span><br/><br/>
                <div className="text-ocean-300/50">// Daily reward</div>
                <span className="text-emerald-300">reward</span>
                <span className="text-ocean-200"> =</span><br/>
                <span className="text-ocean-200">&nbsp;&nbsp;</span>
                <span className="text-ocean-300">activeEquity</span>
                <span className="text-ocean-200"> × </span>
                <span className="text-emerald-300">rateBps</span>
                <span className="text-ocean-200"> × </span>
                <span className="text-ocean-300">days</span><br/>
                <span className="text-ocean-200">&nbsp;&nbsp;/ </span>
                <span className="text-amber-300">10_000</span>
              </div>

              <div className="space-y-2 text-xs">
                {[
                  ['Active Equity',    'Equity tranches whose 2× cap is not yet consumed by wallet income'],
                  ['Equity Depletion', 'Consumed tranches exit activeEquity → reward self-limits naturally'],
                  ['Re-subscribe',     'New subscription adds a fresh tranche → resets earning base upward'],
                  ['Claim Interval',   'Minimum 24 hours between claims (on-chain WITHDRAWAL_COOLDOWN)'],
                  ['Cap Guard',        'Reward clamped to remaining wallet capping before credit'],
                  ['Collect First',    'If 24h elapsed and reward is available, must claim before re-subscribing'],
                ].map(([l, v]) => (
                  <div key={l} className="flex gap-2">
                    <span className="text-emerald-400/60 flex-shrink-0 mt-0.5">→</span>
                    <div><strong className="text-ocean-200">{l}:</strong>{' '}
                    <span className="text-ocean-300/50">{v}</span></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── INCOME CAP ── */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="glass rounded-2xl p-6 border border-amber-500/20 order-2 lg:order-1">
              <div className="text-xs font-mono text-ocean-400/60 mb-3">WALLET CAP EXAMPLE · 100 USDT equity</div>
              {[
                { pct: 0,   label: 'Fresh wallet',    earned: '0',    cap: '200', rem: '200', color: 'from-ocean-600 to-ocean-400' },
                { pct: 50,  label: 'Half consumed',   earned: '100',  cap: '200', rem: '100', color: 'from-ocean-500 to-amber-400' },
                { pct: 85,  label: 'Nearly full',     earned: '170',  cap: '200', rem: '30',  color: 'from-amber-500 to-orange-400' },
                { pct: 100, label: 'Capped — re-subscribe to earn more', earned: '200', cap: '200', rem: '0', color: 'from-red-500 to-red-400' },
              ].map(({ pct, label, earned, cap, rem, color }) => (
                <div key={label} className="mb-4 last:mb-0">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-ocean-300/50">{label}</span>
                    <span className="font-mono text-ocean-300/50">rem: <span className="text-ocean-200">{rem} USDT</span></span>
                  </div>
                  <div className="h-2 rounded-full bg-navy-700 overflow-hidden">
                    <div className={`h-full rounded-full bg-gradient-to-r ${color} transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              ))}
              <div className="mt-4 pt-3 border-t border-ocean-600/20 text-xs font-mono text-ocean-300/30">
                + 50 USDT new subscription → cap: 300 USDT → remaining: 100 USDT
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-400 mb-3 block font-mono">Wallet Income Cap</span>
              <h2 className="text-3xl font-extrabold text-white mb-4" style={{ letterSpacing: '-0.02em' }}>2× Equity Cap</h2>
              <p className="text-ocean-300/60 leading-relaxed mb-4 text-sm">
                Every member's wallet can hold up to <strong className="text-ocean-200">2× their personal equity</strong> in income. All four modules credit the same wallet cap — ensuring sustainable, fair distribution.
              </p>
              <ul className="space-y-2 text-sm">
                {[
                  ['Shared cap',      'All four modules draw from the same 2× wallet income cap'],
                  ['Auto-expand',     'Each new subscription adds 2× that amount to your cap'],
                  ['Module A',        'Referral credited instantly to wallet; forfeited if capped'],
                  ['Modules B & C',   'Unilevel and Leadership accumulate in separate balances; capping applied on claim via Collect tab'],
                  ['Module D',        'Passive rewards clamped to remaining cap at claim time'],
                  ['Partial pay',     'Never a full skip — receive what fits under the remaining cap'],
                ].map(([t, d]) => (
                  <li key={t} className="flex gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 flex-shrink-0" />
                    <span><strong className="text-ocean-200">{t}:</strong> <span className="text-ocean-300/60">{d}</span></span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECURITY ── */}
      <section className="py-20 px-6 bg-navy-900/40">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-white" style={{ letterSpacing: '-0.02em' }}>Battle Tested Security</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: '🛡️', t: 'EOA-Only Checkpoint',    d: 'Every user function requires msg.sender == tx.origin, blocking all smart contract callers and flash-loan bots.' },
              { icon: '⏱️', t: 'Rate Limiting',           d: 'One call per block and a 60-second inter-call cooldown prevents spam, automation exploitation, and replay attacks.' },
              { icon: '🔒', t: 'Reentrancy Guard',        d: 'Mutex lock on all USDT-moving functions (subscribe, claim, withdraw) follows the check-effects-interaction pattern.' },
              { icon: '👑', t: 'Owner-Gated Admin',       d: 'All admin functions are onlyOwner. Admin page is hidden from non-owner wallets in the frontend.' },
              { icon: '🏦', t: 'Liability-Safe Recovery', d: 'recoverExcessUsdt() can only withdraw funds above pending member liabilities — member balances are always protected.' },
              { icon: '✅', t: 'Registration Pre-Check',  d: 'Wallet must hold ≥ 10 USDT to register, preventing dust/zombie accounts from polluting the tree.' },
            ].map(({ icon, t, d }) => (
              <div key={t} className="glass rounded-2xl p-5">
                <div className="text-2xl mb-2">{icon}</div>
                <h3 className="font-bold text-ocean-100 text-sm mb-1">{t}</h3>
                <p className="text-xs text-ocean-300/55 leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW YOUR DEPOSIT WORKS ── */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-ocean-400 mb-3 block font-mono">Every Deposit — Fully Allocated</span>
            <h2 className="text-4xl font-extrabold text-white mb-3" style={{ letterSpacing: '-0.02em' }}>
              Where Your Deposit Goes
            </h2>
            <p className="text-ocean-300/60 text-sm max-w-xl mx-auto">
              Every USDT deposited is split across three purposeful streams — ensuring your{' '}
              <strong className="text-ocean-200">2× income cap is always backed</strong> and achievable.
            </p>
          </div>

          {/* Visual allocation bar */}
          <div className="max-w-3xl mx-auto mb-12">
            <div className="flex rounded-2xl overflow-hidden h-10 mb-3">
              <div className="flex items-center justify-center text-xs font-bold text-white bg-gradient-to-r from-pink-600 to-pink-500" style={{ width: '25%' }}>
                25%
              </div>
              <div className="flex items-center justify-center text-xs font-bold text-white bg-gradient-to-r from-amber-600 to-amber-500" style={{ width: '50%' }}>
                50%
              </div>
              <div className="flex items-center justify-center text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-cyan-500" style={{ width: '10%' }}>
                10%
              </div>
              <div className="flex items-center justify-center text-xs font-bold text-white bg-gradient-to-r from-navy-600 to-navy-500" style={{ width: '15%' }}>
                15%
              </div>
            </div>
            <div className="flex text-xs text-ocean-300/40 font-mono">
              <div style={{ width: '25%' }}>Network Bonuses</div>
              <div style={{ width: '50%' }}>Leverage Income</div>
              <div style={{ width: '10%' }}>Liquidity</div>
              <div style={{ width: '15%' }}>Reserve</div>
            </div>
          </div>

          {/* Allocation cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">

            {/* 25% Network */}
            <div className="glass rounded-2xl p-6 border border-pink-500/25 relative overflow-hidden">
              <div className="absolute top-3 right-4 text-5xl font-black opacity-10 text-pink-400">25</div>
              <div className="text-3xl font-extrabold font-mono text-pink-300 mb-1">25%</div>
              <div className="text-xs font-bold uppercase tracking-widest text-pink-400/70 mb-3 font-mono">Immediate Payouts</div>
              <h3 className="font-bold text-white text-base mb-2">Network Bonuses</h3>
              <p className="text-xs text-ocean-300/55 leading-relaxed mb-4">
                Distributed instantly on every subscription — Referral (10%), Unilevel levels (10%), and Leadership overrides (5%) paid directly to qualifying upline members.
              </p>
              <div className="space-y-1.5 text-xs font-mono">
                {[['Referral (Module A)', '10%', 'text-pink-300'], ['Unilevel (Module B)', '10%', 'text-pink-200'], ['Leadership (Module C)', '5%', 'text-pink-100/70']].map(([l,v,c])=>(
                  <div key={l} className="flex justify-between">
                    <span className="text-ocean-300/45">{l}</span>
                    <span className={`font-bold ${c}`}>{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 50% Leverage */}
            <div className="glass rounded-2xl p-6 border border-amber-500/25 relative overflow-hidden lg:col-span-1">
              <div className="absolute top-3 right-4 text-5xl font-black opacity-10 text-amber-400">50</div>
              <div className="text-3xl font-extrabold font-mono text-amber-300 mb-1">50%</div>
              <div className="text-xs font-bold uppercase tracking-widest text-amber-400/70 mb-3 font-mono">Income Engine</div>
              <h3 className="font-bold text-white text-base mb-2">Leverage Income Stream</h3>
              <p className="text-xs text-ocean-300/55 leading-relaxed mb-4">
                Half of every deposit fuels the leverage wallet — funding algorithmic trading strategies, legal business operations, and income-generating activities that back the passive reward pool.
              </p>
              <div className="bg-amber-500/10 rounded-xl p-3 text-xs font-mono">
                <div className="text-amber-300/70 mb-1">This funds Module D passive rate</div>
                <div className="text-ocean-200 font-bold">0.5% – 10% / day on equity</div>
              </div>
            </div>

            {/* 10% Liquidity */}
            <div className="glass rounded-2xl p-6 border border-cyan-500/25 relative overflow-hidden">
              <div className="absolute top-3 right-4 text-5xl font-black opacity-10 text-cyan-400">10</div>
              <div className="text-3xl font-extrabold font-mono text-cyan-300 mb-1">10%</div>
              <div className="text-xs font-bold uppercase tracking-widest text-cyan-400/70 mb-3 font-mono">Token Ecosystem</div>
              <h3 className="font-bold text-white text-base mb-2">Liquidity Pool</h3>
              <p className="text-xs text-ocean-300/55 leading-relaxed mb-4">
                Automatically added to the token liquidity pool via the on-chain contract interface, ensuring price stability and supporting the long-term token ecosystem.
              </p>
              <div className="bg-cyan-500/10 rounded-xl p-3 text-xs font-mono">
                <div className="text-cyan-300/70 mb-0.5">Auto-deposited on-chain</div>
                <div className="text-ocean-200">addLiquidityUSDT()</div>
              </div>
            </div>

            {/* 15% Reserve / 2× guarantee */}
            <div className="glass rounded-2xl p-6 border border-emerald-500/25 relative overflow-hidden">
              <div className="absolute top-3 right-4 text-5xl font-black opacity-10 text-emerald-400">2×</div>
              <div className="text-3xl font-extrabold font-mono text-emerald-300 mb-1">2×</div>
              <div className="text-xs font-bold uppercase tracking-widest text-emerald-400/70 mb-3 font-mono">Your Guarantee</div>
              <h3 className="font-bold text-white text-base mb-2">Income Cap Promise</h3>
              <p className="text-xs text-ocean-300/55 leading-relaxed mb-4">
                Every member is guaranteed to earn up to <strong className="text-emerald-300">2× their subscribed amount</strong> — from network bonuses immediately and passive rewards over time. The contract tracks this obligation for every subscriber.
              </p>
              <div className="bg-emerald-500/10 rounded-xl p-3 text-xs font-mono">
                <div className="text-emerald-300/70 mb-0.5">Deposit 100 USDT →</div>
                <div className="text-emerald-300 font-bold">Earn up to 200 USDT</div>
              </div>
            </div>

          </div>

          {/* Flow diagram */}
          <div className="mt-10 glass rounded-2xl p-6 max-w-3xl mx-auto">
            <div className="text-xs font-bold uppercase tracking-widest text-ocean-400 mb-4 text-center font-mono">Deposit Flow</div>
            <div className="flex items-center gap-2 flex-wrap justify-center text-xs font-mono">
              {[
                { label: 'Your Deposit', color: 'bg-ocean-500/20 text-ocean-300 border-ocean-500/30', icon: '💳' },
                { arrow: true },
                { label: '25% → Network', color: 'bg-pink-500/15 text-pink-300 border-pink-500/25', icon: '🌐' },
                { label: '50% → Leverage', color: 'bg-amber-500/15 text-amber-300 border-amber-500/25', icon: '📈' },
                { label: '10% → Liquidity', color: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/25', icon: '💧' },
                { arrow: true },
                { label: '2× Back to You', color: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25', icon: '✅' },
              ].map((item, i) => item.arrow
                ? <span key={i} className="text-ocean-400/50 text-base">→</span>
                : (
                  <div key={i} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border ${item.color}`}>
                    <span>{item.icon}</span>
                    <span className="font-semibold">{item.label}</span>
                  </div>
                )
              )}
            </div>
            <p className="text-center text-xs text-ocean-300/35 mt-4 font-mono">
              Network bonuses pay out immediately. Passive rewards fill the remaining cap daily at 0.5%–10%/day.
            </p>
          </div>

        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-6 relative overflow-hidden bg-navy-900/40">
        <div className="orb w-[600px] h-48 bg-ocean-600/12 top-0 left-1/2 -translate-x-1/2 rounded-[50%]" />
        <div className="relative z-10 text-center max-w-2xl mx-auto">
          <h2 className="text-4xl font-extrabold text-white mb-4" style={{ letterSpacing: '-0.03em' }}>Ready to rankUp?</h2>
          <p className="text-ocean-300/60 mb-8 text-sm">Register under a sponsor, subscribe with USDT, and start earning across all four reward modules.</p>
          <button onClick={() => navigate('/dashboard')} className="btn-ocean px-10 py-5 rounded-2xl font-bold text-white text-lg">
            Launch Dashboard →
          </button>
        </div>
      </section>

      <footer className="border-t border-ocean-600/15 py-6 px-6 text-center text-xs text-ocean-300/25 font-mono">
        rankUp · On-Chain Compensation · BNB Smart Chain · All transactions immutable
      </footer>
    </div>
  )
}
