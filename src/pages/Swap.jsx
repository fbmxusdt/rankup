import { useState, useEffect } from 'react'
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt, useChainId } from 'wagmi'
import { formatUnits, parseUnits, isAddress } from 'viem'
import {
  SWAP_CONTRACT_ADDRESS, SWAP_ABI,
  CNCT_ADDRESS, CNCT_ABI,
  USDT_ADDRESSES, USDT_ABI,
} from '../contract'
import { fmt, shortAddr } from '../utils'

// ─────────────────────────────────────────────────────────────────────────────
//  Helpers
// ─────────────────────────────────────────────────────────────────────────────
const SLIPPAGE_OPTIONS = [
  { label: '0.5%', bps: 50  },
  { label: '1%',   bps: 100 },
  { label: '2%',   bps: 200 },
  { label: '5%',   bps: 500 },
]

function fmtToken(raw, decimals = 18, digits = 4) {
  if (!raw && raw !== 0n) return '—'
  const n = typeof raw === 'bigint' ? raw : BigInt(raw)
  return Number(formatUnits(n, decimals)).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

// ─────────────────────────────────────────────────────────────────────────────
//  Approve → Swap flow component
// ─────────────────────────────────────────────────────────────────────────────
function ApproveSwap({ tokenAbi, tokenAddress, spender, amount, swapAbi, swapAddress, swapFn, swapArgs, label, onSuccess }) {
  const { writeContract, data: hash, isPending, error } = useWriteContract()
  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({ hash })
  const [step, setStep]     = useState('approve') // 'approve' | 'swap'
  const [lastHash, setLastHash] = useState(null)

  // After approval confirmed, auto-advance to swap
  useEffect(() => {
    if (isSuccess && hash !== lastHash) {
      setLastHash(hash)
      if (step === 'approve') setStep('swap')
      else { onSuccess?.(); setStep('approve') }
    }
  }, [isSuccess, hash])

  const busy = isPending || confirming
  const handleClick = () => {
    if (step === 'approve') {
      writeContract({ abi: tokenAbi, address: tokenAddress, functionName: 'approve', args: [spender, amount] })
    } else {
      writeContract({ abi: swapAbi, address: swapAddress, functionName: swapFn, args: swapArgs })
    }
  }

  return (
    <div className="space-y-2">
      {/* Progress pills */}
      <div className="flex gap-2 mb-3">
        {['Approve', 'Swap'].map((s, i) => {
          const active = (i === 0 && step === 'approve') || (i === 1 && step === 'swap')
          const done   = i === 0 && step === 'swap'
          return (
            <div key={s} className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono border transition-all
              ${done   ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
              : active ? 'bg-ocean-500/20 border-ocean-500/40 text-ocean-300'
                       : 'bg-navy-800/40 border-navy-700/30 text-ocean-300/30'}`}>
              {done ? '✓' : `${i+1}`} {s}
            </div>
          )
        })}
      </div>

      <button
        onClick={handleClick}
        disabled={busy || !amount}
        className="w-full py-4 rounded-2xl font-bold text-base transition-all duration-200
          bg-gradient-to-r from-ocean-600 to-cyan-500 text-white
          hover:from-ocean-500 hover:to-cyan-400
          disabled:opacity-40 disabled:cursor-not-allowed
          shadow-lg shadow-ocean-500/20 hover:shadow-ocean-500/40
          flex items-center justify-center gap-2"
      >
        {busy && (
          <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.3"/>
            <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
          </svg>
        )}
        {busy ? (isPending ? 'Confirm in wallet…' : 'Processing…') : label}
      </button>

      {error && <p className="text-xs text-red-400 font-mono truncate">{error.shortMessage || error.message}</p>}
      {isSuccess && step === 'approve' && <p className="text-xs text-emerald-400 font-mono">✓ Approved — now confirm swap</p>}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  Promo Banner
// ─────────────────────────────────────────────────────────────────────────────
function PromoBanner() {
  return (
    <div className="relative w-full overflow-hidden rounded-2xl mb-8"
      style={{ background: 'linear-gradient(135deg, #0c1a35 0%, #0a2340 40%, #061830 100%)' }}>
      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-8 -left-8 w-48 h-48 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #0EA5E9 0%, transparent 70%)', animation: 'pulse 3s ease-in-out infinite' }} />
        <div className="absolute -bottom-8 -right-8 w-56 h-56 rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, #06B6D4 0%, transparent 70%)', animation: 'pulse 4s ease-in-out infinite 1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full"
          style={{ background: 'linear-gradient(45deg, transparent 40%, rgba(14,165,233,0.04) 50%, transparent 60%)', backgroundSize: '200% 200%', animation: 'shimmer 4s linear infinite' }} />
        {/* Grid lines */}
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: 'linear-gradient(rgba(14,165,233,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(14,165,233,0.5) 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
      </div>

      <div className="relative z-10 px-6 py-7 md:px-10 md:py-8 flex flex-col md:flex-row items-center gap-6">
        {/* Left content */}
        <div className="flex-1 text-center md:text-left">
          {/* Tag */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-amber-400/40 bg-amber-400/10 mb-3">
            <span className="text-amber-400 text-xs">🔥</span>
            <span className="text-amber-300 text-xs font-bold uppercase tracking-widest font-mono">Promo Offer</span>
          </div>
          {/* Title */}
          <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-2" style={{ letterSpacing: '-0.02em' }}>
            Get a Discount Using{' '}
            <span className="text-transparent bg-clip-text"
              style={{ backgroundImage: 'linear-gradient(90deg, #0EA5E9, #06B6D4, #38BDF8)' }}>
              CNCT Token
            </span>
          </h2>
          {/* Description */}
          <p className="text-ocean-300/70 text-sm max-w-md leading-relaxed mb-4">
            Pay with CNCT and unlock exclusive discounts on subscriptions, reduced fees,
            and priority access to new reward tiers. Hold more, earn more.
          </p>
          {/* Discount badges */}
          <div className="flex flex-wrap gap-2 justify-center md:justify-start mb-5">
            {[['🎯 Subscribe Discount', 'Up to 15% off'], ['⚡ Reduced Fees', 'Fee rebate in CNCT'], ['🏆 Tier Boost', 'Faster rank progression']].map(([t, d]) => (
              <div key={t} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-ocean-500/10 border border-ocean-500/25 text-xs">
                <span className="text-ocean-200 font-semibold">{t}</span>
                <span className="text-ocean-400/60">·</span>
                <span className="text-ocean-300/60">{d}</span>
              </div>
            ))}
          </div>
          {/* Footer links */}
          <div className="flex flex-wrap gap-3 justify-center md:justify-start text-xs font-mono">
            <a href="#promo-terms" className="flex items-center gap-1 text-ocean-400 hover:text-ocean-300 transition-colors underline underline-offset-4 decoration-ocean-400/40">
              📄 Promo Terms
            </a>
            <a href="#how-it-works" className="flex items-center gap-1 text-ocean-400 hover:text-ocean-300 transition-colors underline underline-offset-4 decoration-ocean-400/40">
              ❓ How it Works
            </a>
            <a href="#cnct-benefits" className="flex items-center gap-1 text-ocean-400 hover:text-ocean-300 transition-colors underline underline-offset-4 decoration-ocean-400/40">
              💎 CNCT Benefits
            </a>
            <a href="#support" className="flex items-center gap-1 text-ocean-400 hover:text-ocean-300 transition-colors underline underline-offset-4 decoration-ocean-400/40">
              🛟 Support
            </a>
          </div>
        </div>

        {/* Right — stat cards */}
        <div className="flex flex-col gap-3 shrink-0">
          {[
            { label: 'Max Discount', value: '15%',   color: 'text-emerald-300', bg: 'bg-emerald-500/10 border-emerald-500/25' },
            { label: 'Min Hold',     value: '500 CNCT', color: 'text-amber-300',  bg: 'bg-amber-500/10 border-amber-500/25'  },
            { label: 'Offer Ends',   value: 'Ongoing', color: 'text-ocean-300',  bg: 'bg-ocean-500/10 border-ocean-500/25'  },
          ].map(({ label, value, color, bg }) => (
            <div key={label} className={`px-4 py-3 rounded-xl border ${bg} min-w-36 text-center`}>
              <div className="text-ocean-300/50 text-xs uppercase tracking-widest font-mono mb-0.5">{label}</div>
              <div className={`text-lg font-extrabold font-mono ${color}`}>{value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  Ads Section
// ─────────────────────────────────────────────────────────────────────────────
const ADS = [
  {
    id: 'ad-1',
    tag: 'Sponsored',
    title: 'Earn More with CNCT Staking',
    body: 'Lock your CNCT tokens and earn compounding passive income on top of your rankUp rewards.',
    cta: 'Learn More →',
    href: '#staking',
    accent: 'from-violet-600/20 to-purple-600/10',
    border: 'border-violet-500/25',
    tagColor: 'text-violet-400 bg-violet-500/10 border-violet-500/25',
    icon: '💎',
  },
  {
    id: 'ad-2',
    tag: 'Featured',
    title: 'CNCT × Leverage Trading',
    body: 'Use CNCT as collateral for leveraged positions. Multiply your gains with the built-in leverage income stream.',
    cta: 'Start Trading →',
    href: '#leverage',
    accent: 'from-amber-600/20 to-orange-600/10',
    border: 'border-amber-500/25',
    tagColor: 'text-amber-400 bg-amber-500/10 border-amber-500/25',
    icon: '📈',
  },
  {
    id: 'ad-3',
    tag: 'New',
    title: 'Refer & Earn CNCT Bonus',
    body: 'Bring in new members and earn an additional CNCT bonus on top of your standard 10% USDT referral reward.',
    cta: 'Join Program →',
    href: '#referral',
    accent: 'from-cyan-600/20 to-sky-600/10',
    border: 'border-cyan-500/25',
    tagColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/25',
    icon: '🌐',
  },
]

function AdsSection() {
  return (
    <div className="mt-10">
      <div className="flex items-center gap-2 mb-4">
        <div className="h-px flex-1 bg-ocean-600/20" />
        <span className="text-xs text-ocean-300/30 font-mono uppercase tracking-widest px-3">Promotions</span>
        <div className="h-px flex-1 bg-ocean-600/20" />
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {ADS.map((ad) => (
          <a key={ad.id} href={ad.href}
            className={`block rounded-2xl border ${ad.border} bg-gradient-to-br ${ad.accent} p-5 hover:scale-[1.02] transition-transform duration-200 cursor-pointer group`}>
            <div className="flex items-start justify-between mb-3">
              <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded-full border ${ad.tagColor}`}>
                {ad.tag}
              </span>
              <span className="text-2xl group-hover:scale-110 transition-transform">{ad.icon}</span>
            </div>
            <h3 className="font-bold text-white text-sm mb-1.5 leading-snug">{ad.title}</h3>
            <p className="text-ocean-300/60 text-xs leading-relaxed mb-4">{ad.body}</p>
            <span className="text-xs font-bold text-ocean-400 group-hover:text-ocean-300 transition-colors font-mono">{ad.cta}</span>
          </a>
        ))}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  Main Swap Page
// ─────────────────────────────────────────────────────────────────────────────
export default function Swap() {
  const { address, isConnected } = useAccount()
  const chainId = useChainId()
  const usdtAddress = USDT_ADDRESSES[chainId] || USDT_ADDRESSES[56]

  const [mode,        setMode       ] = useState('buy')  // 'buy' | 'sell'
  const [inputAmt,    setInputAmt   ] = useState('')
  const [slippageBps, setSlippageBps] = useState(100)    // default 1%

  // ── On-chain reads ──────────────────────────────────────────────────────
  const { data: usdtBalance, refetch: refetchUsdt } = useReadContract({
    address: usdtAddress, abi: USDT_ABI, functionName: 'balanceOf',
    args: [address], enabled: !!address,
  })
  const { data: cnctBalance, refetch: refetchCnct } = useReadContract({
    address: CNCT_ADDRESS, abi: CNCT_ABI, functionName: 'balanceOf',
    args: [address], enabled: !!address,
  })
  const { data: tokenId } = useReadContract({
    address: SWAP_CONTRACT_ADDRESS, abi: SWAP_ABI, functionName: 'TOKENID',
  })
  const { data: fee } = useReadContract({
    address: SWAP_CONTRACT_ADDRESS, abi: SWAP_ABI, functionName: 'FEE',
  })

  // ── Price quote: how many tokens out for the current input ──────────────
  const rawInput = (() => {
    const n = parseFloat(inputAmt)
    if (!n || n <= 0) return null
    try { return parseUnits(inputAmt, 18) } catch { return null }
  })()

  const { data: quoteOut } = useReadContract({
    address: SWAP_CONTRACT_ADDRESS,
    abi:     SWAP_ABI,
    functionName: 'convertToken',
    args:    [mode === 'buy' ? usdtAddress : CNCT_ADDRESS, rawInput ?? 0n],
    enabled: !!rawInput && rawInput > 0n,
    watch:   true,
  })

  const poolReady  = tokenId && tokenId > 0n
  const poolFee    = fee ? `${(Number(fee) / 10000).toFixed(2)}%` : '—'

  const inToken  = mode === 'buy' ? 'USDT' : 'CNCT'
  const outToken = mode === 'buy' ? 'CNCT' : 'USDT'
  const inBal    = mode === 'buy' ? usdtBalance : cnctBalance
  const minOut   = quoteOut ? (quoteOut * BigInt(10000 - slippageBps)) / 10000n : 0n

  const refetchAll = () => { refetchUsdt(); refetchCnct() }

  const handleMax = () => {
    if (inBal) setInputAmt(formatUnits(inBal, 18).slice(0, 10))
  }

  // ── Price display ─────────────────────────────────────────────────────
  const priceDisplay = (() => {
    if (!rawInput || !quoteOut || rawInput === 0n) return null
    const inN  = Number(formatUnits(rawInput, 18))
    const outN = Number(formatUnits(quoteOut, 18))
    if (inN === 0) return null
    const rate = outN / inN
    return mode === 'buy'
      ? `1 USDT ≈ ${rate.toFixed(4)} CNCT`
      : `1 CNCT ≈ ${rate.toFixed(4)} USDT`
  })()

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="max-w-4xl mx-auto">

        {/* ── Promo Banner ── */}
        <PromoBanner />

        {/* ── Page title ── */}
        <div className="text-center mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-ocean-400 font-mono">PancakeSwap V3</span>
          <h1 className="text-3xl font-extrabold text-white mt-1 mb-1" style={{ letterSpacing: '-0.02em' }}>
            Swap CNCT ↔ USDT
          </h1>
          <p className="text-ocean-300/55 text-sm">Buy or sell CNCT tokens directly through the on-chain liquidity pool</p>
        </div>

        <div className="grid lg:grid-cols-5 gap-6 items-start">

          {/* ── Swap card (3 cols) ── */}
          <div className="lg:col-span-3">
            <div className="glass rounded-2xl p-6 border border-ocean-500/20">

              {/* Buy / Sell toggle */}
              <div className="flex rounded-xl overflow-hidden border border-ocean-600/20 mb-6 p-1 bg-navy-900/40">
                {[['buy', '🟢 Buy CNCT', 'text-emerald-300'], ['sell', '🔴 Sell CNCT', 'text-red-300']].map(([m, label, col]) => (
                  <button key={m} onClick={() => { setMode(m); setInputAmt('') }}
                    className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 ${mode === m
                      ? `${col} bg-ocean-500/15 border border-ocean-500/30`
                      : 'text-ocean-300/50 hover:text-ocean-300'}`}>
                    {label}
                  </button>
                ))}
              </div>

              {/* Input panel */}
              <div className="rounded-xl bg-navy-900/50 border border-ocean-600/15 p-4 mb-2">
                <div className="flex justify-between text-xs text-ocean-300/50 mb-2 font-mono">
                  <span>You {mode === 'buy' ? 'spend' : 'sell'}</span>
                  <span>
                    Balance: {fmtToken(inBal ?? 0n)} {inToken}
                    {inBal && inBal > 0n && (
                      <button onClick={handleMax} className="ml-2 text-ocean-400 hover:text-ocean-300 font-bold">MAX</button>
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    value={inputAmt}
                    onChange={(e) => setInputAmt(e.target.value)}
                    placeholder="0.00"
                    type="number"
                    min="0"
                    className="flex-1 bg-transparent text-2xl font-bold text-white outline-none placeholder-ocean-300/20 font-mono"
                  />
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-ocean-500/10 border border-ocean-500/25 shrink-0">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold
                      ${inToken === 'USDT' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-ocean-500/20 text-ocean-300'}`}>
                      {inToken[0]}
                    </div>
                    <span className="text-sm font-bold text-ocean-200">{inToken}</span>
                  </div>
                </div>
              </div>

              {/* Arrow separator */}
              <div className="flex justify-center my-1">
                <button onClick={() => { setMode(m => m === 'buy' ? 'sell' : 'buy'); setInputAmt('') }}
                  className="w-8 h-8 rounded-full glass border border-ocean-600/30 flex items-center justify-center text-ocean-400 hover:text-ocean-200 hover:border-ocean-500/50 transition-all">
                  ↕
                </button>
              </div>

              {/* Output panel */}
              <div className="rounded-xl bg-navy-900/50 border border-ocean-600/15 p-4 mb-5">
                <div className="flex justify-between text-xs text-ocean-300/50 mb-2 font-mono">
                  <span>You receive (estimated)</span>
                  <span>Balance: {fmtToken((mode === 'buy' ? cnctBalance : usdtBalance) ?? 0n)} {outToken}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 text-2xl font-bold font-mono text-ocean-200">
                    {quoteOut ? fmtToken(quoteOut) : <span className="text-ocean-300/25">0.00</span>}
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-ocean-500/10 border border-ocean-500/25 shrink-0">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold
                      ${outToken === 'USDT' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-ocean-500/20 text-ocean-300'}`}>
                      {outToken[0]}
                    </div>
                    <span className="text-sm font-bold text-ocean-200">{outToken}</span>
                  </div>
                </div>
              </div>

              {/* Slippage */}
              <div className="mb-5">
                <div className="text-xs text-ocean-300/50 font-mono mb-2">Slippage Tolerance <span className="text-ocean-400">(max 5%)</span></div>
                <div className="flex gap-2">
                  {SLIPPAGE_OPTIONS.map(({ label, bps }) => (
                    <button key={bps} onClick={() => setSlippageBps(bps)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold font-mono transition-all border
                        ${slippageBps === bps
                          ? 'bg-ocean-500/20 border-ocean-500/40 text-ocean-300'
                          : 'bg-navy-800/30 border-navy-700/30 text-ocean-300/40 hover:text-ocean-300/70'}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price info */}
              {priceDisplay && (
                <div className="flex justify-between text-xs font-mono text-ocean-300/50 mb-4 px-1">
                  <span>Rate</span>
                  <span className="text-ocean-300">{priceDisplay}</span>
                </div>
              )}
              {quoteOut && rawInput && (
                <div className="flex justify-between text-xs font-mono text-ocean-300/50 mb-5 px-1">
                  <span>Min. received</span>
                  <span className="text-ocean-300">{fmtToken(minOut)} {outToken}</span>
                </div>
              )}

              {/* CTA */}
              {!isConnected ? (
                <div className="rounded-xl bg-ocean-500/10 border border-ocean-500/25 py-4 text-center text-sm text-ocean-300/70">
                  Connect wallet to swap
                </div>
              ) : !poolReady ? (
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 py-4 text-center text-xs text-amber-300 font-mono">
                  ⚠ Liquidity pool not initialized yet
                </div>
              ) : !rawInput ? (
                <div className="w-full py-4 rounded-2xl bg-navy-800/50 border border-navy-700/30 text-center text-ocean-300/40 text-sm">
                  Enter amount to swap
                </div>
              ) : mode === 'buy' ? (
                <ApproveSwap
                  tokenAbi={[{ name: 'approve', type: 'function', stateMutability: 'nonpayable', inputs: [{ name: 'spender', type: 'address' }, { name: 'amount', type: 'uint256' }], outputs: [{ type: 'bool' }] }]}
                  tokenAddress={usdtAddress}
                  spender={SWAP_CONTRACT_ADDRESS}
                  amount={rawInput}
                  swapAbi={SWAP_ABI}
                  swapAddress={SWAP_CONTRACT_ADDRESS}
                  swapFn="swapUSDT"
                  swapArgs={[rawInput, slippageBps]}
                  label={`Buy ${fmtToken(quoteOut ?? 0n)} CNCT →`}
                  onSuccess={refetchAll}
                />
              ) : (
                <ApproveSwap
                  tokenAbi={[{ name: 'approve', type: 'function', stateMutability: 'nonpayable', inputs: [{ name: 'spender', type: 'address' }, { name: 'amount', type: 'uint256' }], outputs: [{ type: 'bool' }] }]}
                  tokenAddress={CNCT_ADDRESS}
                  spender={SWAP_CONTRACT_ADDRESS}
                  amount={rawInput}
                  swapAbi={SWAP_ABI}
                  swapAddress={SWAP_CONTRACT_ADDRESS}
                  swapFn="swapCNCT"
                  swapArgs={[rawInput, slippageBps]}
                  label={`Sell CNCT → ${fmtToken(quoteOut ?? 0n)} USDT`}
                  onSuccess={refetchAll}
                />
              )}
            </div>
          </div>

          {/* ── Info panel (2 cols) ── */}
          <div className="lg:col-span-2 space-y-4">

            {/* Pool info */}
            <div className="glass rounded-2xl p-5 border border-ocean-600/20">
              <div className="text-xs font-bold uppercase tracking-widest text-ocean-400/60 mb-4 font-mono">Pool Info</div>
              {[
                ['Pool Status', poolReady ? '● Active' : '○ Uninitialized', poolReady ? 'text-emerald-400' : 'text-red-400'],
                ['DEX',         'PancakeSwap V3',  'text-ocean-200'],
                ['Fee Tier',    poolFee,           'text-ocean-200'],
                ['Network',     'BNB Smart Chain', 'text-ocean-200'],
                ['USDT',        shortAddr('0x55d398326f99059fF775485246999027B3197955'), 'text-ocean-300 font-mono'],
                ['CNCT',        shortAddr(CNCT_ADDRESS), 'text-ocean-300 font-mono'],
              ].map(([l, v, c]) => (
                <div key={l} className="flex justify-between text-xs py-1.5 border-b border-ocean-600/10 last:border-0">
                  <span className="text-ocean-300/50">{l}</span>
                  <span className={`font-medium ${c}`}>{v}</span>
                </div>
              ))}
            </div>

            {/* Wallet balances */}
            {isConnected && (
              <div className="glass rounded-2xl p-5 border border-ocean-600/20">
                <div className="text-xs font-bold uppercase tracking-widest text-ocean-400/60 mb-4 font-mono">Your Balances</div>
                {[
                  ['USDT', fmtToken(usdtBalance ?? 0n), 'text-emerald-300'],
                  ['CNCT', fmtToken(cnctBalance ?? 0n), 'text-ocean-300'],
                ].map(([t, v, c]) => (
                  <div key={t} className="flex items-center justify-between py-2 border-b border-ocean-600/10 last:border-0">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold
                      ${t === 'USDT' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-ocean-500/20 text-ocean-300 border border-ocean-500/30'}`}>
                      {t[0]}
                    </div>
                    <span className={`text-sm font-bold font-mono ${c}`}>{v}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Quick guide */}
            <div className="glass rounded-2xl p-5 border border-ocean-600/20">
              <div className="text-xs font-bold uppercase tracking-widest text-ocean-400/60 mb-3 font-mono">How to Swap</div>
              {[
                ['1', 'Connect your BSC wallet'],
                ['2', 'Enter the amount to buy or sell'],
                ['3', 'Set slippage tolerance'],
                ['4', 'Approve token spending'],
                ['5', 'Confirm the swap transaction'],
              ].map(([n, s]) => (
                <div key={n} className="flex items-start gap-2.5 py-1.5 border-b border-ocean-600/10 last:border-0">
                  <span className="w-5 h-5 rounded-full bg-ocean-500/20 border border-ocean-500/30 text-ocean-400 text-xs flex items-center justify-center font-bold flex-shrink-0 mt-0.5">{n}</span>
                  <span className="text-xs text-ocean-300/60">{s}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Ads Section ── */}
        <AdsSection />

      </div>
    </div>
  )
}
