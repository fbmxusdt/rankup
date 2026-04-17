import { useState, useEffect, useCallback } from 'react'
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt, useChainId } from 'wagmi'
import { CONTRACT_ADDRESS, CONTRACT_ABI, USDT_ABI, USDT_ADDRESSES } from '../contract'
import { fmt, shortAddr, rankLabel, countdown, parseUsdt } from '../utils'
import { StatCard, CapBar, RankBadge, TxButton, SectionHeader, Input, Alert } from '../components/UI'
import { isAddress, maxUint256 } from 'viem'

const TABS = [
  { id: 'overview',  label: 'Overview',  icon: '◈' },
  { id: 'register',  label: 'Register',  icon: '✦' },
  { id: 'subscribe', label: 'Deposit & Sub', icon: '⟳' },
  { id: 'collect',   label: 'Collect',   icon: '◇' },
  { id: 'genealogy', label: 'Genealogy', icon: '⬡' },
  { id: 'withdraw',  label: 'Withdraw',  icon: '↑' },
]

// ── Approve + action 2-step ─────────────────────────────────────────────────
function ApproveFlow({ address: addr, usdtAddress, amount, btnLabel, functionName, args, onSuccess, checkpointLocked, cooldownLabel }) {
  const { data: allowance, refetch } = useReadContract({
    address: usdtAddress, abi: USDT_ABI, functionName: 'allowance',
    args: [addr, CONTRACT_ADDRESS], enabled: !!addr && !!usdtAddress, watch: true,
  })
  const needsApproval = !allowance || allowance < amount
  const { writeContract, data: hash, isPending, error } = useWriteContract()
  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({ hash })
  useEffect(() => { if (isSuccess) refetch() }, [isSuccess, refetch])

  if (checkpointLocked) return (
    <button disabled className="w-full py-3 px-4 rounded-xl font-semibold text-sm bg-navy-800/50 border border-navy-700/30 text-ocean-300/40 cursor-not-allowed flex items-center justify-center gap-2">
      ⏱ {cooldownLabel ?? 'Cooldown active'}
    </button>
  )

  if (needsApproval) return (
    <div className="space-y-3">
      <Alert type="warning">
        Approve USDT spending first. Current allowance: <strong className="font-mono">${fmt(allowance ?? 0n)}</strong>
      </Alert>
      <button
        onClick={() => writeContract({ address: usdtAddress, abi: USDT_ABI, functionName: 'approve', args: [CONTRACT_ADDRESS, maxUint256] })}
        disabled={isPending || confirming}
        className="w-full py-3 px-4 rounded-xl font-semibold text-sm bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {(isPending || confirming) && <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.3"/><path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg>}
        {isPending ? 'Confirm in wallet…' : confirming ? 'Approving…' : '① Approve USDT'}
      </button>
      {error && <p className="text-xs text-red-400 font-mono">{error.shortMessage}</p>}
    </div>
  )
  return (
    <TxButton abi={CONTRACT_ABI} address={CONTRACT_ADDRESS} functionName={functionName} args={args} onSuccess={onSuccess}>
      {btnLabel}
    </TxButton>
  )
}

// ── Passive rate bar ─────────────────────────────────────────────────────────
function RateBar({ rateBps }) {
  const pct = Math.min(100, (Number(rateBps) / 1000) * 100)
  const rateStr = (Number(rateBps) / 100).toFixed(2)
  const color = pct > 70 ? 'from-red-500 to-orange-400' : pct > 40 ? 'from-amber-500 to-amber-300' : 'from-ocean-500 to-emerald-400'
  return (
    <div>
      <div className="flex justify-between text-xs mb-1.5">
        <span className="text-ocean-300/50">Daily Rate</span>
        <span className="font-mono font-bold text-emerald-300">{rateStr}% / day</span>
      </div>
      <div className="h-2 rounded-full bg-navy-700 overflow-hidden">
        <div className={`h-full rounded-full bg-gradient-to-r ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="flex justify-between text-xs mt-1 text-ocean-300/30 font-mono">
        <span>0.5% floor</span><span>10% ceiling</span>
      </div>
    </div>
  )
}

// ── Tree Node (recursive, fetches its own children) ──────────────────────────
function TreeNode({ nodeAddr, currentDepth, maxDepth, isLast, isRoot, myAddress, onSetRoot }) {
  const [expanded, setExpanded] = useState(currentDepth < 2) // auto-expand first 2 levels

  const { data: info   } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getMemberInfo',      args: [nodeAddr], enabled: !!nodeAddr })
  const { data: wallet } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getWalletData',      args: [nodeAddr], enabled: !!nodeAddr })
  const { data: active } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'isLeadershipActive', args: [nodeAddr], enabled: !!nodeAddr })
  const children = info?.children ?? []
  const childCount = children.length
  const hasChildren = childCount > 0
  const canGoDeeper = currentDepth < maxDepth

  const rankR = Number(info?.rank ?? 0)
  const isSelf = nodeAddr?.toLowerCase() === myAddress?.toLowerCase()

  const rankBg = rankR === 2 ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
               : rankR === 1 ? 'bg-ocean-500/20 border-ocean-500/40 text-ocean-300'
               :               'bg-navy-700/80 border-navy-600/30 text-slate-400'

  const rankDot = rankR === 2 ? 'bg-amber-400' : rankR === 1 ? 'bg-ocean-400' : 'bg-slate-600'

  if (!info) return (
    <div className="flex items-start gap-2 mb-2">
      <div className="skeleton h-12 w-full rounded-xl opacity-30" />
    </div>
  )

  return (
    <div className="relative">
      {/* Vertical connector line for non-root nodes */}
      {!isRoot && (
        <div className="absolute left-[-17px] top-0 bottom-0 w-px bg-ocean-600/25" style={{ display: isLast ? 'none' : 'block' }} />
      )}

      <div className={`mb-2 group relative ${!isRoot ? 'ml-4' : ''}`}>
        {/* Horizontal connector */}
        {!isRoot && (
          <div className="absolute left-[-17px] top-[20px] w-4 h-px bg-ocean-600/25" />
        )}

        {/* Node card */}
        <div className={`rounded-xl border transition-all duration-150 overflow-hidden
          ${isSelf
            ? 'bg-ocean-500/10 border-ocean-500/35 shadow-sm shadow-ocean-500/10'
            : 'glass border-ocean-600/15 hover:border-ocean-500/25'}`}>
          <div className="flex items-center gap-2 p-2.5 pr-3">
            {/* Expand/collapse toggle */}
            {hasChildren && canGoDeeper ? (
              <button
                onClick={() => setExpanded(e => !e)}
                className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0 bg-navy-700/60 hover:bg-ocean-500/20 transition-colors text-ocean-300/60 hover:text-ocean-300"
              >
                <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor">
                  {expanded
                    ? <path d="M0 2.5h8L4 6.5z"/>
                    : <path d="M2.5 0v8L6.5 4z"/>}
                </svg>
              </button>
            ) : (
              <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                {hasChildren && !canGoDeeper
                  ? <span className="text-ocean-300/25 text-xs">…</span>
                  : <span className={`w-1.5 h-1.5 rounded-full ${rankDot} opacity-40`} />}
              </div>
            )}

            {/* Rank badge */}
            <div className={`w-6 h-6 rounded-md border text-xs font-bold font-mono flex items-center justify-center flex-shrink-0 ${rankBg}`}>
              {rankR}
            </div>

            {/* Address + status — clicking address sets it as new tree root */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => onSetRoot?.(nodeAddr)}
                  className={`text-xs font-mono truncate transition-colors text-left
                    ${isSelf
                      ? 'text-ocean-200 font-bold hover:text-ocean-100'
                      : 'text-ocean-300/80 hover:text-ocean-200'
                    } hover:underline underline-offset-2 decoration-ocean-400/40`}
                  title={`Set ${nodeAddr} as tree root`}
                >
                  {shortAddr(nodeAddr)}
                </button>
                {isSelf && <span className="text-xs bg-ocean-500/20 border border-ocean-500/30 text-ocean-400 rounded px-1 py-0 font-mono flex-shrink-0">you</span>}
                {active && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" title="Leadership active" />}
              </div>
              <div className="text-xs text-ocean-300/35 font-mono">
                {rankLabel(info.rank)}
                {childCount > 0 && <span className="ml-2 text-ocean-400/50">· {childCount} direct{childCount !== 1 ? 's' : ''}</span>}
              </div>
            </div>

            {/* Volumes */}
            <div className="hidden sm:flex gap-3 text-right flex-shrink-0">
              {[
                ['PV', info.personalVolume],
                ['GV', info.groupVolume],
              ].map(([l, v]) => (
                <div key={l} className="text-right">
                  <div className="text-xs text-ocean-300/30 font-mono">{l}</div>
                  <div className="text-xs font-mono font-bold text-ocean-200">${fmt(v)}</div>
                </div>
              ))}
              {wallet && (
                <div className="text-right">
                  <div className="text-xs text-ocean-300/30 font-mono">Earned</div>
                  <div className="text-xs font-mono font-bold text-emerald-300">${fmt(wallet.totalIncome)}</div>
                </div>
              )}
            </div>
          </div>

          {/* Mobile volumes */}
          <div className="sm:hidden flex gap-3 px-3 pb-2 text-xs font-mono">
            <span className="text-ocean-300/30">PV <span className="text-ocean-200">${fmt(info.personalVolume)}</span></span>
            <span className="text-ocean-300/30">GV <span className="text-ocean-200">${fmt(info.groupVolume)}</span></span>
            {wallet && <span className="text-ocean-300/30">Earned <span className="text-emerald-300">${fmt(wallet.totalIncome)}</span></span>}
          </div>
        </div>

        {/* Children — recursive, pass onSetRoot down */}
        {expanded && hasChildren && canGoDeeper && (
          <div className="relative ml-2 mt-1 pl-4 border-l border-ocean-600/20">
            {children.map((childAddr, i) => (
              <TreeNode
                key={childAddr}
                nodeAddr={childAddr}
                currentDepth={currentDepth + 1}
                maxDepth={maxDepth}
                isLast={i === children.length - 1}
                isRoot={false}
                myAddress={myAddress}
                onSetRoot={onSetRoot}
              />
            ))}
          </div>
        )}

        {/* Depth-limit hint — also clickable to dive into that node */}
        {expanded && hasChildren && !canGoDeeper && (
          <button
            onClick={() => onSetRoot?.(nodeAddr)}
            className="ml-6 mt-1 px-3 py-1.5 rounded-lg bg-navy-800/30 border border-navy-700/20 text-xs text-ocean-300/30 font-mono hover:bg-ocean-500/10 hover:border-ocean-500/20 hover:text-ocean-300/60 transition-all w-full text-left"
          >
            +{childCount} node{childCount !== 1 ? 's' : ''} — click to dive in from this node
          </button>
        )}
      </div>
    </div>
  )
}

// ── Genealogy Tree ─────────────────────────────────────────────────────────────
function GenealogyTree({ rootAddress, myAddress }) {
  const [maxDepth, setMaxDepth] = useState(3)
  // Navigation history — stack of addresses walked into. rootAddress is always the base.
  const [history, setHistory] = useState([rootAddress])
  const currentRoot = history[history.length - 1]

  // When the external rootAddress changes (e.g. lookup panel), reset history
  const prevRootRef = useState(rootAddress)
  if (prevRootRef[0] !== rootAddress) {
    prevRootRef[0] = rootAddress
    if (history[0] !== rootAddress) setHistory([rootAddress])
  }

  const { data: rootInfo } = useReadContract({
    address: CONTRACT_ADDRESS, abi: CONTRACT_ABI,
    functionName: 'getMemberInfo', args: [currentRoot], enabled: !!currentRoot,
  })
  const totalChildren = rootInfo?.children?.length ?? 0

  const handleSetRoot = (addr) => {
    setHistory(h => [...h, addr])
  }

  const handleBack = () => {
    setHistory(h => h.length > 1 ? h.slice(0, -1) : h)
  }

  const handleHome = () => {
    setHistory([rootAddress])
  }

  return (
    <div>
      {/* Controls row */}
      <div className="flex items-center justify-between mb-3 flex-wrap gap-3">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1 flex-wrap min-w-0">
          {history.map((addr, i) => {
            const isLast = i === history.length - 1
            return (
              <span key={`${addr}-${i}`} className="flex items-center gap-1">
                {i > 0 && <span className="text-ocean-600/40 text-xs">›</span>}
                <button
                  onClick={() => setHistory(h => h.slice(0, i + 1))}
                  disabled={isLast}
                  className={`text-xs font-mono transition-colors px-1.5 py-0.5 rounded
                    ${isLast
                      ? 'text-ocean-200 font-bold bg-ocean-500/10 border border-ocean-500/20 cursor-default'
                      : 'text-ocean-300/50 hover:text-ocean-300 hover:bg-ocean-500/10'}`}
                >
                  {addr?.toLowerCase() === myAddress?.toLowerCase() ? 'you' : shortAddr(addr)}
                  {i === 0 && history.length > 1 && <span className="ml-1 text-ocean-400/40">⌂</span>}
                </button>
              </span>
            )
          })}
          {totalChildren > 0 && (
            <span className="text-ocean-300/30 text-xs font-mono ml-1">· {totalChildren} direct</span>
          )}
        </div>

        {/* Nav buttons + depth */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {history.length > 1 && (
            <>
              <button onClick={handleBack}
                className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-mono text-ocean-300/60 hover:text-ocean-300 hover:bg-ocean-500/10 border border-navy-700/30 hover:border-ocean-600/40 transition-all">
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M6 2L3 5l3 3"/>
                </svg>
                Back
              </button>
              <button onClick={handleHome}
                className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-mono text-ocean-300/40 hover:text-ocean-300 hover:bg-ocean-500/10 border border-navy-700/30 hover:border-ocean-600/40 transition-all">
                ⌂
              </button>
            </>
          )}
          <span className="text-xs text-ocean-300/40 font-mono ml-1">Depth</span>
          <div className="flex gap-1">
            {[2, 3, 4, 5].map(d => (
              <button key={d} onClick={() => setMaxDepth(d)}
                className={`w-7 h-7 rounded-lg text-xs font-bold font-mono transition-all border
                  ${maxDepth === d
                    ? 'bg-ocean-500/25 border-ocean-500/50 text-ocean-300'
                    : 'bg-navy-800/40 border-navy-700/30 text-ocean-300/40 hover:text-ocean-300/70 hover:border-ocean-600/40'}`}>
                {d}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mb-3 text-xs font-mono text-ocean-300/40">
        {[
          ['bg-amber-400', 'Senior Leader'],
          ['bg-ocean-400', 'Leader'],
          ['bg-slate-600', 'Unranked'],
          ['bg-emerald-400 animate-pulse', 'Active'],
        ].map(([cls, label]) => (
          <span key={label} className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${cls}`} />
            {label}
          </span>
        ))}
        <span className="text-ocean-300/25">· Click address to re-root tree</span>
      </div>

      {/* Tree */}
      <div className="glass rounded-2xl p-4 border border-ocean-600/20 overflow-x-auto">
        {currentRoot ? (
          <TreeNode
            key={currentRoot}
            nodeAddr={currentRoot}
            currentDepth={1}
            maxDepth={maxDepth}
            isLast={true}
            isRoot={true}
            myAddress={myAddress}
            onSetRoot={handleSetRoot}
          />
        ) : (
          <div className="py-8 text-center text-ocean-300/30 text-sm font-mono">No root address</div>
        )}
      </div>

      <p className="text-xs text-ocean-300/20 mt-2 font-mono text-center">
        Click any address to navigate into their subtree · Use breadcrumbs or Back to return
      </p>
    </div>
  )
}

// ── Genealogy flat node (used for sponsor display) ────────────────────────────
function GenealogyNode({ address: nodeAddr }) {
  const { data: info   } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getMemberInfo',   args: [nodeAddr], enabled: !!nodeAddr })
  const { data: wallet } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getWalletData',   args: [nodeAddr], enabled: !!nodeAddr })
  const { data: active } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'isLeadershipActive', args: [nodeAddr], enabled: !!nodeAddr })
  if (!info) return <div className="skeleton h-20 rounded-xl" />
  const rankR = Number(info.rank)
  const rankColors = ['text-slate-400','text-ocean-300','text-amber-300']
  return (
    <div className="glass rounded-xl p-4 hover:border-ocean-500/25 transition-all">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold font-mono ${rankR===2?'bg-amber-500/20 text-amber-300':rankR===1?'bg-ocean-500/20 text-ocean-300':'bg-navy-700 text-slate-400'}`}>R{rankR}</div>
          <div>
            <div className="text-sm font-mono text-ocean-200 flex items-center gap-2">{shortAddr(nodeAddr)}{active&&<span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"/>}</div>
            <div className={`text-xs ${rankColors[rankR]}`}>{rankLabel(info.rank)}</div>
          </div>
        </div>
        <div className="flex gap-3 text-right flex-wrap">
          {[['Personal','personalVolume'],['Group','groupVolume'],['Earned','totalIncome']].map(([l,k])=>(
            <div key={l}><div className="text-xs text-ocean-300/40">{l}</div>
            <div className="text-sm font-mono text-ocean-200">${fmt(k==='totalIncome'?(wallet?.totalIncome??0n):info[k])}</div></div>
          ))}
        </div>
      </div>
      {info.activeUntil>0n&&<div className="mt-2 text-xs font-mono text-ocean-300/40">⏱ {countdown(info.activeUntil)}</div>}
    </div>
  )
}

// ── Affiliate / Referral Card ─────────────────────────────────────────────────
function AffiliateCard({ address, sponsor, directReferralVolume }) {
  const [copied, setCopied] = useState(false)

  // Build referral link — user shares this, sponsor param pre-fills registration
  const referralLink = typeof window !== 'undefined'
    ? `${window.location.origin}/?ref=${address}`
    : `https://rankup.app/?ref=${address}`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referralLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // Fallback for older browsers
      const el = document.createElement('textarea')
      el.value = referralLink
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  return (
    <div className="space-y-4">
      {/* Success banner */}
      <div className="flex items-center gap-3 glass rounded-2xl p-4 border border-emerald-500/25 bg-emerald-500/5">
        <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 8l3.5 3.5L13 4.5" stroke="#34D399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div>
          <div className="text-sm font-bold text-emerald-300">Account Registered</div>
          <div className="text-xs text-ocean-300/50 font-mono mt-0.5">
            Sponsor: <span className="text-ocean-200">{shortAddr(sponsor)}</span>
          </div>
        </div>
      </div>

      {/* Referral link card */}
      <div className="glass rounded-2xl p-5 border border-ocean-500/20">
        <div className="flex items-center gap-2 mb-4">
          {/* Link icon */}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-ocean-400">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
          </svg>
          <span className="text-xs font-bold uppercase tracking-widest text-ocean-400/70 font-mono">My Referral Link</span>
        </div>

        {/* Link display + copy */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1 min-w-0 overflow-hidden bg-navy-900/60 border border-ocean-600/20 rounded-xl px-3 py-2.5">
            <p className="truncate text-xs font-mono text-ocean-300/60">{referralLink}</p>
          </div>
          <button
            onClick={handleCopy}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold font-mono transition-all flex-shrink-0
              ${copied
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                : 'bg-ocean-500/10 border-ocean-500/30 text-ocean-300 hover:bg-ocean-500/20 hover:border-ocean-500/50'}`}
          >
            {copied ? (
              <>
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                  <path d="M3 8l3.5 3.5L13 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                </svg>
                Copy Link
              </>
            )}
          </button>
        </div>

        <p className="text-xs text-ocean-300/35 mt-3 font-mono">
          Share this link — anyone who registers using it becomes your direct referral.
          You earn 10% of every subscription they make (Module A).
        </p>
      </div>

      {/* Referral stats */}
      <div className="glass rounded-2xl p-5 border border-ocean-600/20">
        <div className="text-xs font-bold uppercase tracking-widest text-ocean-400/60 mb-4 font-mono">Referral Stats</div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Direct Ref Volume', value: `$${fmt(directReferralVolume ?? 0n)}`, hint: 'Sum of directs\' subscriptions', color: 'text-ocean-200' },
            { label: 'Referral Bonus (A)', value: '10%',        hint: 'Of each direct subscription',  color: 'text-pink-300'  },
          ].map(({ label, value, hint, color }) => (
            <div key={label} className="bg-navy-800/50 rounded-xl p-3">
              <div className="text-ocean-300/40 text-xs mb-1">{label}</div>
              <div className={`font-mono font-bold text-sm ${color}`}>{value}</div>
              <div className="text-ocean-300/25 text-xs mt-0.5">{hint}</div>
            </div>
          ))}
        </div>
      </div>

      {/* How referrals work */}
      <div className="glass rounded-2xl p-5 border border-ocean-600/20">
        <div className="text-xs font-bold uppercase tracking-widest text-ocean-400/60 mb-3 font-mono">How Referrals Work</div>
        {[
          ['1', 'Share your referral link with anyone.'],
          ['2', 'They register using your address as sponsor.'],
          ['3', 'Every time they subscribe, you earn 10% (Module A).'],
          ['4', 'Their volume counts toward your Unilevel and Leadership rank.'],
          ['5', 'More direct referrals → higher passive rate (Module D).'],
        ].map(([n, text]) => (
          <div key={n} className="flex items-start gap-2.5 py-1.5 border-b border-ocean-600/10 last:border-0">
            <span className="w-5 h-5 rounded-full bg-ocean-500/20 border border-ocean-500/30 text-ocean-400 text-xs flex items-center justify-center font-bold flex-shrink-0 mt-0.5">{n}</span>
            <span className="text-xs text-ocean-300/55">{text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { address, isConnected } = useAccount()
  const chainId = useChainId()
  const [tab, setTab] = useState('overview')
  const [sponsorInput,  setSponsorInput]  = useState(() => {
    if (typeof window === 'undefined') return ''
    // 1. Check if the dashboard itself was loaded with ?ref= directly
    const urlRef = new URLSearchParams(window.location.search).get('ref')
    if (urlRef && /^0x[0-9a-fA-F]{40}$/.test(urlRef)) {
      localStorage.setItem('rankup_ref', urlRef)   // persist it too
      return urlRef
    }
    // 2. Fall back to localStorage (set by Landing page when ?ref= was on the root URL)
    const stored = localStorage.getItem('rankup_ref')
    if (stored && /^0x[0-9a-fA-F]{40}$/.test(stored)) return stored
    return ''
  })
  const [depositAmt,    setDepositAmt]    = useState('')
  const [subscribeAmt,  setSubscribeAmt]  = useState('')
  const [lookupAddr,    setLookupAddr]    = useState('')
  const [withdrawAmt,   setWithdrawAmt]   = useState('')
  const usdtAddress = USDT_ADDRESSES[chainId] ?? USDT_ADDRESSES[56]

  // Reads
  const { data: info,    isLoading: infoLoading,    refetch: refetchInfo    } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getMemberInfo',          args: [address], enabled: !!address, watch: true })
  const { data: wallet,  isLoading: walletLoading,  refetch: refetchWallet  } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getWalletData',          args: [address], enabled: !!address, watch: true })
  const { data: passive, isLoading: passiveLoading, refetch: refetchPassive } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getPassiveData',         args: [address], enabled: !!address, watch: true })
  const { data: unilevel,                           refetch: refetchUnilevel     } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getUnilevelData',     args: [address], enabled: !!address, watch: true })
  const { data: withdrawLimit,                      refetch: refetchWithdrawLimit} = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getWithdrawalLimit', args: [address], enabled: !!address, watch: true })
  const { data: preview,                            refetch: refetchPreview } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'previewPassiveReward',    args: [address], enabled: !!address, watch: true })
  const { data: passiveRate,                        refetch: refetchRate    } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getCurrentPassiveRate',   args: [address], enabled: !!address, watch: true })
  const { data: uniSlots,                           refetch: refetchSlots   } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getUniLevelQualification',args: [address], enabled: !!address, watch: true })
  const { data: isLeaderActive,                     refetch: refetchLeader  } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'isLeadershipActive',      args: [address], enabled: !!address, watch: true })
  const { data: usdtBalance,                        refetch: refetchUsdt    } = useReadContract({ address: usdtAddress, abi: USDT_ABI, functionName: 'balanceOf', args: [address], enabled: !!address && !!usdtAddress, watch: true })
  const { data: hasMin,                             refetch: refetchHasMin  } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'hasMinBalance',           args: [address], enabled: !!address })
  const { data: minUpgrade,                         refetch: refetchMinUpg  } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getMinimumUpgrade',       args: [address], enabled: !!address, watch: true })

  // Checkpoint & cooldown reads — used to disable buttons before on-chain revert
  const { data: lastCallTime,  refetch: refetchCallTime  } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'lastCallTime',  args: [address], enabled: !!address, watch: true })
  const { data: lastCallBlock, refetch: refetchCallBlock } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'lastCallBlock', args: [address], enabled: !!address, watch: true })

  // Contract constant — used to derive cooldown guards client-side without hardcoding 86400
  const { data: withdrawalCooldownRaw } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'WITHDRAWAL_COOLDOWN' })
  // Fall back to 86400 (24h) if not yet loaded — keeps UI consistent before first read
  const COOLDOWN_SECS = withdrawalCooldownRaw ? Number(withdrawalCooldownRaw) : 86400

  const { data: lookupInfo,  isLoading: lookupLoading  } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getMemberInfo',   args: [lookupAddr], enabled: isAddress(lookupAddr) })
  const { data: lookupWallet                           } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getWalletData',   args: [lookupAddr], enabled: isAddress(lookupAddr) })

  const refetchAll = useCallback(() => {
    refetchInfo(); refetchWallet(); refetchPassive(); refetchPreview()
    refetchRate(); refetchSlots(); refetchLeader(); refetchUsdt()
    refetchHasMin(); refetchMinUpg(); refetchCallTime(); refetchCallBlock()
    refetchUnilevel(); refetchWithdrawLimit()
  }, [refetchInfo, refetchWallet, refetchPassive, refetchPreview, refetchRate,
      refetchSlots, refetchLeader, refetchUsdt, refetchHasMin, refetchMinUpg,
      refetchCallTime, refetchCallBlock, refetchUnilevel, refetchWithdrawLimit])

  // Refetch everything whenever the user switches tabs — ensures data is fresh
  // without relying solely on wagmi's background polling interval.
  useEffect(() => { if (address) refetchAll() }, [tab, address])

  // ── Cooldown guards ────────────────────────────────────────────────────────
  // `tick` increments every second, forcing these derived values to recompute
  // so the countdown display and disabled state update without a blockchain poll.
  const nowSec = Math.floor(Date.now() / 1000) // tick is a dependency via component re-render

  // checkPoint: 60-second inter-call cooldown after any state-changing tx
  const checkpointCooldownSecs = lastCallTime
    ? Math.max(0, Number(lastCallTime) + 60 - nowSec)
    : 0
  const checkpointLocked = checkpointCooldownSecs > 0

  // Passive claim: 24-hour cooldown (passive.coolDown set on each claim)
  const passiveCooldownSecs = passive?.coolDown && passive.coolDown > 0n
    ? Math.max(0, Number(passive.coolDown) + COOLDOWN_SECS - nowSec)
    : 0
  const passiveLocked = passiveCooldownSecs > 0

  // Unilevel claim: 24-hour cooldown (unilevel.coolDown set on first credit or claim)
  const unilevelCooldownSecs = unilevel?.coolDown && unilevel.coolDown > 0n
    ? Math.max(0, Number(unilevel.coolDown) + COOLDOWN_SECS - nowSec)
    : 0
  const unilevelLocked = unilevelCooldownSecs > 0

  // Leadership claim: 24-hour cooldown (member.coolDown set on first credit or claim)
  const leadershipCooldownSecs = info?.coolDown && info.coolDown > 0n
    ? Math.max(0, Number(info.coolDown) + COOLDOWN_SECS - nowSec)
    : 0
  const leadershipLocked = leadershipCooldownSecs > 0

  // Withdraw: 24-hour cooldown (wallet.coolDown set on depositUSDT + withdraw)
  const withdrawCooldownSecs = wallet?.coolDown && wallet.coolDown > 0n
    ? Math.max(0, Number(wallet.coolDown) + COOLDOWN_SECS - nowSec)
    : 0
  const withdrawLocked = withdrawCooldownSecs > 0

  // Helper: format remaining seconds as "Xm Ys" or "Xh Ym"
  const fmtCooldown = (secs) => {
    if (secs <= 0) return null
    if (secs < 3600) return `${Math.floor(secs / 60)}m ${secs % 60}s`
    return `${Math.floor(secs / 3600)}h ${Math.floor((secs % 3600) / 60)}m`
  }

  const isRegistered = info && info.parent !== '0x0000000000000000000000000000000000000000'

  const subAmtRaw     = parseUsdt(subscribeAmt)
  const depositAmtRaw = parseUsdt(depositAmt)
  const withdrawAmtRaw = parseUsdt(withdrawAmt)

  // Withdrawal band from contract getWithdrawalLimit
  const withdrawMin = withdrawLimit?.[0] ?? 0n
  const withdrawMax = withdrawLimit?.[1] ?? 0n

  // Live 1-second ticker so cooldown counters update without waiting for a block
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000)
    return () => clearInterval(id)
  }, [])

  // Cap derived from wallet
  const walletCap     = wallet ? (info?.personalVolume ?? 0n) * 2n : 0n
  const walletEarned  = wallet?.totalIncome ?? 0n
  const walletCapping = wallet?.capping ?? 0n
  const capPctVal     = walletCap > 0n ? Math.min(100, Number((walletEarned * 10000n) / walletCap) / 100) : 0

  if (!isConnected) return (
    <div className="pt-16 min-h-screen flex items-center justify-center">
      <div className="text-center max-w-md px-6">
        <div className="text-5xl mb-4">🔒</div>
        <h2 className="text-2xl font-bold text-ocean-100 mb-2">Wallet Not Connected</h2>
        <p className="text-ocean-300/60">Connect your wallet to access your dashboard.</p>
      </div>
    </div>
  )

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {/* Header */}
        <div className="mb-8 flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-white mb-1" style={{ letterSpacing: '-0.02em' }}>Dashboard</h1>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-mono text-ocean-300/50">{shortAddr(address)}</span>
              {isRegistered ? <RankBadge rank={info.rank} active={isLeaderActive} />
                : <span className="text-xs text-amber-300/70 font-mono border border-amber-500/30 px-2 py-0.5 rounded-full">Not Registered</span>}
            </div>
          </div>
          <div className="flex gap-3 flex-wrap">
            <div className="glass rounded-xl px-4 py-2"><div className="text-xs text-ocean-300/40">USDT Balance</div><div className="text-lg font-bold font-mono text-ocean-100">${fmt(usdtBalance??0n)}</div></div>
            {isRegistered && <div className="glass rounded-xl px-4 py-2"><div className="text-xs text-ocean-300/40">Earnings</div><div className="text-lg font-bold font-mono text-emerald-300">${fmt(wallet?.balance??0n)}</div></div>}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 glass rounded-2xl p-1.5 overflow-x-auto">
          {TABS.map(({ id, label, icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex-1 justify-center
                ${tab===id?'bg-ocean-500/20 text-ocean-200 border border-ocean-500/30':'text-ocean-300/50 hover:text-ocean-300 hover:bg-ocean-500/10'}`}>
              {icon} {label}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW ── */}
        {tab === 'overview' && (
          <div className="space-y-5">
            {!isRegistered && <Alert type="warning">Not registered. Go to <button onClick={()=>setTab('register')} className="underline font-semibold">Register</button> to join.</Alert>}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Personal Volume" value={`$${fmt(info?.personalVolume??0n)}`} sub="Your equity base"   loading={infoLoading} />
              <StatCard label="Group Volume"    value={`$${fmt(info?.groupVolume??0n)}`}    sub="Personal+downline" loading={infoLoading} />
              <StatCard label="Total Income"    value={`$${fmt(wallet?.totalIncome??0n)}`}  sub="Lifetime earnings" loading={walletLoading} />
              <StatCard label="Passive Equity"  value={`$${fmt(passive?.totalEquity??0n)}`} sub="Active equity base" loading={passiveLoading} />
            </div>

            {/* Wallet cap bar */}
            {isRegistered && walletCap > 0n && (
              <CapBar pct={capPctVal} cap={fmt(walletCap)} earned={fmt(walletEarned)} remaining={fmt(walletCapping)} />
            )}

            <div className="grid md:grid-cols-3 gap-4">
              {/* Leadership */}
              <div className="glass rounded-2xl p-5">
                <div className="text-xs font-medium text-ocean-200/60 uppercase tracking-wider mb-3">Leadership</div>
                <div className="flex items-center justify-between mb-4">
                  <RankBadge rank={info?.rank??0n} active={isLeaderActive} />
                  <span className={`text-xs font-mono px-2 py-1 rounded-lg ${isLeaderActive?'bg-emerald-500/15 text-emerald-300':'bg-red-500/15 text-red-400'}`}>
                    {isLeaderActive?'● Active':'○ Inactive'}
                  </span>
                </div>
                {[['Direct R1', info?.directRank1Count?.toString()??'—'],['Direct R2', info?.directRank2Count?.toString()??'—'],['Subs', info?.totalSubscriptions?.toString()??'—']].map(([l,v])=>(
                  <div key={l} className="flex justify-between text-xs py-1 border-b border-ocean-600/10 last:border-0">
                    <span className="text-ocean-300/50">{l}</span><span className="font-mono text-ocean-200">{v}</span>
                  </div>
                ))}
              </div>

              {/* Passive summary */}
              <div className="glass rounded-2xl p-5">
                <div className="text-xs font-medium text-ocean-200/60 uppercase tracking-wider mb-3">Passive Module D</div>
                <RateBar rateBps={passiveRate??0n} />
                <div className="mt-4 space-y-1 text-xs">
                  {[['Total Equity', `$${fmt(passive?.totalEquity??0n)}`],['Passive Earned', `$${fmt(passive?.totalIncome??0n)}`],['Pending Claim', `$${fmt(preview?.[4]??0n)}`]].map(([l,v])=>(
                    <div key={l} className="flex justify-between py-1 border-b border-ocean-600/10 last:border-0">
                      <span className="text-ocean-300/50">{l}</span><span className="font-mono text-ocean-200">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Unilevel slots */}
              <div className="glass rounded-2xl p-5">
                <div className="text-xs font-medium text-ocean-200/60 uppercase tracking-wider mb-3">
                  Unilevel Slots <span className="text-ocean-400 font-mono ml-1">{Number(uniSlots??0)}/10</span>
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {Array.from({length:10},(_,i)=>{const q=Number(uniSlots??0)>=(i+1);return(
                    <div key={i} className={`rounded text-center text-xs font-mono py-1 font-bold ${q?'bg-ocean-500/20 border border-ocean-500/40 text-ocean-300':'bg-navy-800/50 border border-navy-700/30 text-navy-500'}`}>{i+2}</div>
                  )})}
                </div>
              </div>
            </div>

            {/* Quick withdraw */}
            {isRegistered && (wallet?.balance??0n) > 0n && (
              <div className="glass rounded-2xl p-5 border border-emerald-500/20">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div><div className="text-xs font-medium text-ocean-200/60 uppercase tracking-wider mb-1">Withdrawable Balance</div>
                  <div className="text-3xl font-bold font-mono text-emerald-300">${fmt(wallet.balance)}</div></div>
                  <button
                    onClick={() => setTab('withdraw')}
                    className="px-4 py-2 rounded-xl bg-ocean-500/10 border border-ocean-500/25 text-sm font-semibold text-ocean-300 hover:bg-ocean-500/20 transition-all"
                  >
                    Withdraw →
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── REGISTER ── */}
        {tab === 'register' && (
          <div className="max-w-lg">
            <SectionHeader title="Register Account" subtitle="Join the rankUp network under a sponsor." />
            {isRegistered
              ? <AffiliateCard address={address} sponsor={info.parent} directReferralVolume={info.directReferralVolume} />
              : (
                <div className="glass rounded-2xl p-6 space-y-5">
                  {!hasMin && <Alert type="warning">Your USDT balance (${fmt(usdtBalance??0n)}) is below the 10 USDT minimum required to register.</Alert>}
                  <Input label="Sponsor Address" value={sponsorInput} onChange={setSponsorInput} placeholder="0x..." mono hint="Must already be a registered member." />
                  {sponsorInput && !isAddress(sponsorInput) && <Alert type="error">Invalid address format.</Alert>}
                  <TxButton abi={CONTRACT_ABI} address={CONTRACT_ADDRESS} functionName="register" args={[sponsorInput]}
                    disabled={!isAddress(sponsorInput) || !hasMin || checkpointLocked}
                    onSuccess={() => { localStorage.removeItem('rankup_ref'); refetchAll() }}>
                    {checkpointLocked ? `Cooldown ${fmtCooldown(checkpointCooldownSecs)}` : 'Register →'}
                  </TxButton>
                  <div className="text-xs text-ocean-300/40 border-t border-ocean-600/20 pt-3 space-y-1">
                    <p>• Wallet must hold ≥ 10 USDT (not spent — just verified).</p>
                    <p>• Sponsor cannot be changed after registration.</p>
                    <p>• Gas-only transaction.</p>
                  </div>
                </div>
              )
            }
          </div>
        )}

        {/* ── SUBSCRIBE ── */}
        {tab === 'subscribe' && (
          <div className="max-w-lg space-y-4">
            <SectionHeader title="Subscribe" subtitle="Pay USDT to increase equity, trigger all network bonuses, and register a new passive equity tranche." />
            {!isRegistered
              ? <Alert type="warning">Register first.</Alert>
              : (
                <div className="space-y-4">

                  {/* ── Step 1: Deposit ── */}
                  <div className="glass rounded-2xl p-6 space-y-4 border border-ocean-500/20">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold font-mono text-ocean-400 bg-ocean-500/15 border border-ocean-500/30 rounded px-2 py-0.5">STEP 1</span>
                      <span className="text-sm font-semibold text-ocean-200">Deposit USDT → Wallet Balance</span>
                    </div>
                    <p className="text-xs text-ocean-300/50">
                      Pulls USDT from your external wallet. Must be a <strong className="text-ocean-300/80">multiple of 10 USDT</strong> and
                      at least your <strong className="text-ocean-300/80">minimum required amount</strong> shown below —
                      which is the higher of the global floor (10 USDT) or your last subscription amount (no downgrade rule).
                    </p>

                    <div className="flex justify-between text-xs font-mono px-1">
                      <span className="text-ocean-300/40">External USDT</span>
                      <span className={`font-bold ${(usdtBalance??0n)>0n?'text-ocean-200':'text-red-400'}`}>${fmt(usdtBalance??0n)}</span>
                    </div>
                    <div className="flex justify-between text-xs font-mono px-1">
                      <span className="text-ocean-300/40">Your minimum (floor or last sub)</span>
                      <span className="text-amber-300 font-bold">${fmt(minUpgrade??0n)}</span>
                    </div>

                    <Input label={`Deposit Amount — min $${fmt(minUpgrade??0n)} USDT`} value={depositAmt} onChange={setDepositAmt}
                      placeholder={`e.g. $${fmt(minUpgrade??0n)} or more, multiples of 10`}
                      hint="Minimum enforced on-chain by _calculateMinimumUpgrade: max(lastSubscription, globalFloor)." />

                    {depositAmtRaw && (
                      <div className="bg-navy-800/50 rounded-xl p-3 text-xs font-mono space-y-1">
                        <div className="text-ocean-300/50 mb-1.5">Funding distribution on deposit</div>
                        <div className="flex justify-between"><span className="text-ocean-300/45">Leverage wallet (50% default)</span><span className="text-amber-300">${fmt(depositAmtRaw * 5000n / 10000n)}</span></div>
                        <div className="flex justify-between"><span className="text-ocean-300/45">Liquidity contract (10% default)</span><span className="text-cyan-300">${fmt(depositAmtRaw * 1000n / 10000n)}</span></div>
                        <div className="border-t border-ocean-600/20 pt-1 flex justify-between font-bold">
                          <span className="text-ocean-300/50">Credited to wallet (full amount)</span>
                          <span className="text-emerald-300">${fmt(depositAmtRaw)}</span>
                        </div>
                        <div className="text-ocean-300/30 text-xs pt-0.5">Actual funding split set by owner · contract USDT balance tracked on-chain</div>
                      </div>
                    )}

                    {depositAmtRaw && (
                      <ApproveFlow
                        address={address} usdtAddress={usdtAddress} amount={depositAmtRaw}
                        btnLabel={`① Deposit $${fmt(depositAmtRaw)} USDT →`}
                        functionName="depositUSDT" args={[depositAmtRaw]} onSuccess={refetchAll}
                        checkpointLocked={checkpointLocked}
                        cooldownLabel={`Checkpoint cooldown ${fmtCooldown(checkpointCooldownSecs)}`}
                      />
                    )}
                  </div>

                  {/* ── Step 2: Subscribe ── */}
                  <div className="glass rounded-2xl p-6 space-y-4 border border-emerald-500/20">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold font-mono text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 rounded px-2 py-0.5">STEP 2</span>
                      <span className="text-sm font-semibold text-ocean-200">Subscribe → Activate Bonuses</span>
                    </div>
                    <p className="text-xs text-ocean-300/50">Deducts from your Wallet Balance (no external approval needed). Triggers all four reward modules and registers a passive equity tranche.</p>

                    <div className="flex justify-between text-xs font-mono px-1">
                      <span className="text-ocean-300/40">Wallet Balance</span>
                      <span className={`font-bold ${(wallet?.balance??0n)>0n?'text-emerald-300':'text-red-400'}`}>${fmt(wallet?.balance??0n)}</span>
                    </div>
                    <div className="flex justify-between text-xs font-mono px-1">
                      <span className="text-ocean-300/40">Your minimum (floor or last sub)</span>
                      <span className="text-amber-300 font-bold">${fmt(minUpgrade??0n)}</span>
                    </div>

                    <Input label={`Subscribe Amount — min $${fmt(minUpgrade??0n)} USDT`} value={subscribeAmt} onChange={setSubscribeAmt}
                      placeholder={`e.g. $${fmt(minUpgrade??0n)} or more, multiples of 10`}
                      hint="On-chain rule: must be ≥ max(lastSubscription, globalFloor) and a multiple of 10 USDT." />

                    {subAmtRaw && (
                      <div className="bg-navy-800/50 rounded-xl p-3 text-xs font-mono space-y-1.5">
                        <div className="text-ocean-300/50 mb-1.5">Network bonus distribution preview</div>
                        {[
                          ['Referral A (10%)',   subAmtRaw*10n/100n, 'text-pink-300'],
                          ['Unilevel B (10%)',   subAmtRaw*10n/100n, 'text-ocean-300'],
                          ['Leadership C (5%)',  subAmtRaw* 5n/100n, 'text-amber-300'],
                        ].map(([l,v,c])=>(
                          <div key={l} className="flex justify-between"><span className="text-ocean-300/50">{l}</span><span className={c}>${fmt(v)}</span></div>
                        ))}
                        <div className="border-t border-ocean-600/20 pt-1.5 flex justify-between font-bold">
                          <span className="text-ocean-300/50">Max network out (25%)</span><span className="text-white">${fmt(subAmtRaw*25n/100n)}</span>
                        </div>
                        <div className="border-t border-ocean-600/20 pt-1.5 space-y-1">
                          <div className="flex justify-between"><span className="text-emerald-300/60">New passive equity tranche</span><span className="text-emerald-300">${fmt(subAmtRaw)}</span></div>
                          <div className="flex justify-between"><span className="text-ocean-300/50">Income cap added (2×)</span><span className="text-ocean-200">${fmt(subAmtRaw*2n)}</span></div>
                        </div>
                      </div>
                    )}

                    <TxButton
                      abi={CONTRACT_ABI} address={CONTRACT_ADDRESS}
                      functionName="subscribe" args={[subAmtRaw ?? 0n]}
                      disabled={!subAmtRaw || (wallet?.balance??0n) < (subAmtRaw??0n) || checkpointLocked}
                      onSuccess={refetchAll}
                    >
                      {checkpointLocked
                        ? `⏱ Cooldown ${fmtCooldown(checkpointCooldownSecs)}`
                        : `② Subscribe $${subAmtRaw ? fmt(subAmtRaw) : '0'} from Wallet →`}
                    </TxButton>
                    {subAmtRaw && (wallet?.balance??0n) < subAmtRaw && (
                      <Alert type="error">Wallet balance insufficient. Deposit first in Step 1.</Alert>
                    )}
                  </div>

                </div>
              )
            }
          </div>
        )}

        {/* ── COLLECT ── */}
        {tab === 'collect' && (
          <div className="max-w-lg space-y-4">
            <SectionHeader title="Collect Rewards" subtitle="Claim your passive, unilevel, and leadership rewards. All modules enforce a 24-hour cooldown." />
            {!isRegistered
              ? <Alert type="warning">Register and subscribe first.</Alert>
              : (passive?.totalEquity??0n) === 0n
              ? <Alert type="info">No equity deposited yet. Subscribe to start earning rewards.</Alert>
              : (
                <div className="space-y-4">

                  {/* ── MODULE D: Passive ── */}
                  <div className="glass rounded-2xl p-5 border border-emerald-500/15">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-xs font-bold font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-emerald-400">MODULE D</span>
                      <span className="text-sm font-semibold text-ocean-200">Passive Rewards</span>
                    </div>
                    <RateBar rateBps={passiveRate??0n} />
                    <div className="mt-4 grid grid-cols-2 gap-2 text-xs mb-4">
                      {[
                        ['Total Equity',  `$${fmt(passive?.totalEquity??0n)}`],
                        ['Active Equity', `$${fmt(preview?.[3]??0n)}`],
                        ['Rate',          `${(Number(passiveRate??0n)/100).toFixed(2)}%/day`],
                        ['Matured Days',  `${Number(preview?.[2]??0n)}d`],
                      ].map(([l,v]) => (
                        <div key={l} className="bg-navy-800/50 rounded-lg p-2">
                          <div className="text-ocean-300/40 mb-0.5">{l}</div>
                          <div className="font-mono font-bold text-ocean-200">{v}</div>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className="text-xs text-ocean-300/40 font-mono">Claimable</div>
                        <div className="text-2xl font-bold font-mono text-emerald-300">${fmt(preview?.[4]??0n)}</div>
                        <div className="text-xs text-ocean-300/30 font-mono">Gross ${fmt(preview?.[0]??0n)}</div>
                      </div>
                      <div className="text-right text-xs font-mono text-ocean-300/30">
                        {passive?.coolDown > 0n && (
                          <div>Earned ${fmt(passive?.totalIncome??0n)}</div>
                        )}
                        {passiveLocked && <div className="text-amber-400/70">⏱ {fmtCooldown(passiveCooldownSecs)}</div>}
                      </div>
                    </div>
                    <TxButton abi={CONTRACT_ABI} address={CONTRACT_ADDRESS} functionName="claimPassiveRewards" args={[]}
                      disabled={(preview?.[4]??0n)===0n || (wallet?.capping??0n)===0n || checkpointLocked || passiveLocked}
                      onSuccess={refetchAll}>
                      {checkpointLocked ? `⏱ Checkpoint ${fmtCooldown(checkpointCooldownSecs)}`
                        : passiveLocked  ? `⏱ Unlocks in ${fmtCooldown(passiveCooldownSecs)}`
                        : `Claim $${fmt(preview?.[4]??0n)} Passive →`}
                    </TxButton>
                  </div>

                  {/* ── MODULE B: Unilevel ── */}
                  <div className="glass rounded-2xl p-5 border border-ocean-500/15">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-xs font-bold font-mono px-2 py-0.5 rounded-full bg-ocean-500/15 border border-ocean-500/25 text-ocean-400">MODULE B</span>
                      <span className="text-sm font-semibold text-ocean-200">Unilevel Rewards</span>
                    </div>
                    {(unilevel?.balance??0n) === 0n && (unilevel?.totalIncome??0n) === 0n
                      ? <p className="text-xs text-ocean-300/40 font-mono">No unilevel balance yet. Earn as your upline's subscribe proceeds flow to you.</p>
                      : (
                        <>
                          <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                            {[
                              ['Claimable', `$${fmt(unilevel?.balance??0n)}`,      'text-ocean-300'],
                              ['Lifetime',  `$${fmt(unilevel?.totalIncome??0n)}`,   'text-ocean-200'],
                            ].map(([l,v,c]) => (
                              <div key={l} className="bg-navy-800/50 rounded-lg p-2">
                                <div className="text-ocean-300/40 mb-0.5">{l}</div>
                                <div className={`font-mono font-bold ${c}`}>{v}</div>
                              </div>
                            ))}
                          </div>
                          {unilevelLocked && (
                            <p className="text-xs text-amber-400/70 font-mono mb-2">⏱ Unlocks in {fmtCooldown(unilevelCooldownSecs)}</p>
                          )}
                          <TxButton abi={CONTRACT_ABI} address={CONTRACT_ADDRESS} functionName="claimUnilevelRewards" args={[]}
                            disabled={(unilevel?.balance??0n)===0n || checkpointLocked || unilevelLocked}
                            onSuccess={refetchAll} variant="ghost">
                            {checkpointLocked ? `⏱ Checkpoint ${fmtCooldown(checkpointCooldownSecs)}`
                              : unilevelLocked ? `⏱ Unlocks in ${fmtCooldown(unilevelCooldownSecs)}`
                              : `Claim $${fmt(unilevel?.balance??0n)} Unilevel →`}
                          </TxButton>
                        </>
                      )}
                  </div>

                  {/* ── MODULE C: Leadership ── */}
                  <div className="glass rounded-2xl p-5 border border-amber-500/15">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-xs font-bold font-mono px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/25 text-amber-400">MODULE C</span>
                      <span className="text-sm font-semibold text-ocean-200">Leadership Rewards</span>
                    </div>
                    {(info?.balance??0n) === 0n && (info?.totalIncome??0n) === 0n
                      ? <p className="text-xs text-ocean-300/40 font-mono">No leadership balance yet. Earn when ranked members subscribe under you.</p>
                      : (
                        <>
                          <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                            {[
                              ['Claimable', `$${fmt(info?.balance??0n)}`,     'text-amber-300'],
                              ['Lifetime',  `$${fmt(info?.totalIncome??0n)}`,  'text-ocean-200'],
                            ].map(([l,v,c]) => (
                              <div key={l} className="bg-navy-800/50 rounded-lg p-2">
                                <div className="text-ocean-300/40 mb-0.5">{l}</div>
                                <div className={`font-mono font-bold ${c}`}>{v}</div>
                              </div>
                            ))}
                          </div>
                          {leadershipLocked && (
                            <p className="text-xs text-amber-400/70 font-mono mb-2">⏱ Unlocks in {fmtCooldown(leadershipCooldownSecs)}</p>
                          )}
                          <TxButton abi={CONTRACT_ABI} address={CONTRACT_ADDRESS} functionName="claimLeadershipRewards" args={[]}
                            disabled={(info?.balance??0n)===0n || checkpointLocked || leadershipLocked}
                            onSuccess={refetchAll} variant="ghost">
                            {checkpointLocked    ? `⏱ Checkpoint ${fmtCooldown(checkpointCooldownSecs)}`
                              : leadershipLocked ? `⏱ Unlocks in ${fmtCooldown(leadershipCooldownSecs)}`
                              : `Claim $${fmt(info?.balance??0n)} Leadership →`}
                          </TxButton>
                        </>
                      )}
                  </div>

                </div>
              )
            }
          </div>
        )}

        {/* ── GENEALOGY ── */}
        {tab === 'genealogy' && (
          <div>
            <SectionHeader title="Genealogy Tree" subtitle="Explore your downline network. Children are fetched directly from the contract." />

            {!isRegistered ? (
              <Alert type="warning">Register first to view your network tree.</Alert>
            ) : (
              <div className="space-y-6">

                {/* ── Your tree ── */}
                <div>
                  <div className="text-xs font-medium text-ocean-300/50 uppercase tracking-wide mb-3">
                    Your Downline Tree
                  </div>
                  <GenealogyTree rootAddress={address} myAddress={address} />
                </div>

                {/* ── Sponsor node ── */}
                {info?.parent && info.parent !== address && (
                  <div>
                    <div className="text-xs font-medium text-ocean-300/50 uppercase tracking-wide mb-3">Your Sponsor</div>
                    <GenealogyNode address={info.parent} />
                  </div>
                )}

                {/* ── Address lookup ── */}
                <div className="glass rounded-2xl p-5 border border-ocean-600/20">
                  <div className="text-xs font-medium text-ocean-300/50 uppercase tracking-wide mb-3">
                    Explore Any Node
                  </div>
                  <Input label="Member Address" value={lookupAddr} onChange={setLookupAddr} placeholder="0x..." mono />
                  {isAddress(lookupAddr) && lookupAddr.toLowerCase() !== address?.toLowerCase() && (
                    <div className="mt-4">
                      {lookupLoading
                        ? <div className="skeleton h-20 rounded-xl" />
                        : lookupInfo
                        ? <GenealogyTree rootAddress={lookupAddr} myAddress={address} />
                        : <Alert type="info">No data found for this address.</Alert>}
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>
        )}

        {/* ── WITHDRAW ── */}
        {tab === 'withdraw' && (
          <div className="max-w-lg">
            <SectionHeader title="Withdraw" subtitle="Transfer USDT earnings to your wallet. Amount must be within the daily withdrawal band." />
            {!isRegistered ? <Alert type="warning">Register first.</Alert>
              : (wallet?.balance??0n) === 0n
              ? <div className="glass rounded-2xl p-8 text-center">
                  <div className="text-3xl mb-3 opacity-30">💸</div>
                  <div className="text-ocean-200/60">No balance yet</div>
                  <div className="text-xs text-ocean-300/30 mt-1">Collect rewards first, then withdraw here</div>
                </div>
              : (
                <div className="glass rounded-2xl p-6 space-y-5">

                  {/* Balance display */}
                  <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-4 text-center">
                    <div className="text-xs font-medium text-emerald-300/60 uppercase tracking-wider mb-1">Available Balance</div>
                    <div className="text-4xl font-bold font-mono text-emerald-300">${fmt(wallet.balance)}</div>
                  </div>

                  {/* Withdrawal band */}
                  {(withdrawMin > 0n || withdrawMax > 0n) && (
                    <div className="rounded-xl bg-navy-800/50 border border-ocean-600/15 p-3 text-xs font-mono space-y-1.5">
                      <div className="text-ocean-300/50 mb-1">Daily Withdrawal Band (based on active equity)</div>
                      <div className="flex justify-between">
                        <span className="text-ocean-300/40">Minimum</span>
                        <span className="text-ocean-200 font-bold">${fmt(withdrawMin)} USDT</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-ocean-300/40">Maximum</span>
                        <span className="text-ocean-200 font-bold">${fmt(withdrawMax)} USDT</span>
                      </div>
                    </div>
                  )}

                  {/* Amount input */}
                  <Input
                    label={`Withdraw Amount (min $${fmt(withdrawMin)} – max $${fmt(withdrawMax)})`}
                    value={withdrawAmt}
                    onChange={setWithdrawAmt}
                    placeholder={`e.g. ${fmt(withdrawMin)}`}
                    hint="Enter an amount within the band above. Multiple of 1 USDT."
                  />

                  {/* Validation alerts */}
                  {withdrawAmtRaw && withdrawAmtRaw > (wallet?.balance??0n) && (
                    <Alert type="error">Amount exceeds your wallet balance.</Alert>
                  )}
                  {withdrawAmtRaw && withdrawMin > 0n && withdrawAmtRaw < withdrawMin && (
                    <Alert type="warning">Amount is below the minimum withdrawal of ${fmt(withdrawMin)}.</Alert>
                  )}
                  {withdrawAmtRaw && withdrawMax > 0n && withdrawAmtRaw > withdrawMax && (
                    <Alert type="warning">Amount exceeds the maximum withdrawal of ${fmt(withdrawMax)}.</Alert>
                  )}

                  {/* Info rows */}
                  <div className="space-y-1 text-xs font-mono px-1">
                    <div className="flex justify-between text-ocean-300/40"><span>Destination</span><span className="text-ocean-200">{shortAddr(address)}</span></div>
                    <div className="flex justify-between text-ocean-300/40"><span>Token</span><span className="text-ocean-200">USDT BEP20</span></div>
                    {withdrawLocked && (
                      <div className="flex justify-between text-amber-300/70 pt-1">
                        <span>24h Cooldown</span>
                        <span className="font-bold">{fmtCooldown(withdrawCooldownSecs)} remaining</span>
                      </div>
                    )}
                    {checkpointLocked && (
                      <div className="flex justify-between text-ocean-300/50 pt-0.5">
                        <span>Checkpoint</span>
                        <span className="font-bold">{fmtCooldown(checkpointCooldownSecs)} remaining</span>
                      </div>
                    )}
                  </div>

                  {/* Withdraw button */}
                  <TxButton
                    abi={CONTRACT_ABI} address={CONTRACT_ADDRESS}
                    functionName="withdraw"
                    args={[withdrawAmtRaw ?? 0n]}
                    disabled={
                      !withdrawAmtRaw || withdrawAmtRaw === 0n ||
                      withdrawAmtRaw > (wallet?.balance??0n) ||
                      (withdrawMin > 0n && withdrawAmtRaw < withdrawMin) ||
                      (withdrawMax > 0n && withdrawAmtRaw > withdrawMax) ||
                      checkpointLocked || withdrawLocked
                    }
                    onSuccess={() => { refetchAll(); setWithdrawAmt('') }}
                  >
                    {checkpointLocked
                      ? `⏱ Checkpoint ${fmtCooldown(checkpointCooldownSecs)}`
                      : withdrawLocked
                      ? `⏱ Unlocks in ${fmtCooldown(withdrawCooldownSecs)}`
                      : withdrawAmtRaw
                      ? `Withdraw $${fmt(withdrawAmtRaw)} USDT →`
                      : 'Enter amount to withdraw'}
                  </TxButton>

                  <p className="text-xs text-center text-ocean-300/30">
                    {withdrawLocked
                      ? `24-hour cooldown active. Next withdrawal in ${fmtCooldown(withdrawCooldownSecs)}.`
                      : '24-hour cooldown resets after each withdrawal. 60-second security checkpoint applies.'}
                  </p>
                </div>
              )
            }
          </div>
        )}

      </div>
    </div>
  )
}
