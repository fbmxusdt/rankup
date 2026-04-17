import { useState } from 'react'
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi'

/* ── StatCard ────────────────────────────────────────────────────────────── */
export function StatCard({ label, value, sub, accent, icon, loading }) {
  return (
    <div className="glass rounded-2xl p-5 relative overflow-hidden group hover:border-ocean-500/30 transition-all duration-300 shimmer-card">
      <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-10 ${accent || 'bg-ocean-400'}`} />
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-3">
          <span className="text-xs font-medium text-ocean-200/60 uppercase tracking-wider">{label}</span>
          {icon && <span className="text-ocean-400/60">{icon}</span>}
        </div>
        {loading
          ? <div className="skeleton h-8 w-28 rounded" />
          : <div className="text-2xl font-bold text-ocean-50 font-mono">{value}</div>
        }
        {sub && <div className="mt-1 text-xs text-ocean-300/50">{sub}</div>}
      </div>
    </div>
  )
}

/* ── CapBar ─────────────────────────────────────────────────────────────── */
export function CapBar({ pct, cap, earned, remaining }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-ocean-200/60 uppercase tracking-wider">Income Cap (2× Equity)</span>
        <span className="text-xs font-mono text-ocean-300">{pct.toFixed(1)}% used</span>
      </div>
      <div className="h-2.5 rounded-full bg-navy-700 overflow-hidden mb-3">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${pct}%`,
            background: pct > 85
              ? 'linear-gradient(90deg, #EF4444, #F97316)'
              : pct > 60
              ? 'linear-gradient(90deg, #F59E0B, #EAB308)'
              : 'linear-gradient(90deg, #0284C7, #38BDF8)',
            boxShadow: pct > 0 ? '0 0 8px rgba(56,189,248,0.4)' : 'none',
          }}
        />
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { l: 'Cap',       v: cap },
          { l: 'Earned',    v: earned },
          { l: 'Remaining', v: remaining },
        ].map(({ l, v }) => (
          <div key={l} className="bg-navy-800/50 rounded-lg p-2">
            <div className="text-xs text-ocean-300/50 mb-0.5">{l}</div>
            <div className="text-sm font-bold font-mono text-ocean-100">${v}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── RankBadge ──────────────────────────────────────────────────────────── */
export function RankBadge({ rank, active }) {
  const r = Number(rank)
  const cfg = r === 2
    ? { label: '★ Senior Leader', cls: 'rank-2' }
    : r === 1
    ? { label: '◆ Leader',        cls: 'rank-1' }
    : { label: '● Unranked',      cls: 'rank-0' }
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono ${cfg.cls}`}>
      {cfg.label}
      {r > 0 && (
        <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
      )}
    </span>
  )
}

/* ── TxButton ───────────────────────────────────────────────────────────── */
export function TxButton({ abi, address, functionName, args, children, disabled, onSuccess, variant = 'primary' }) {
  const { writeContract, data: hash, isPending, error: writeError } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash })
  const [lastHash, setLastHash] = useState(null)

  if (isSuccess && hash && hash !== lastHash) {
    setLastHash(hash)
    onSuccess?.()
  }

  const handleClick = () => {
    writeContract({ abi, address, functionName, args })
  }

  const busy = isPending || isConfirming

  const baseClass = 'w-full py-3 px-4 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed'
  const variantClass = variant === 'danger'
    ? 'bg-red-500/20 border border-red-500/40 text-red-300 hover:bg-red-500/30'
    : variant === 'ghost'
    ? 'bg-ocean-500/10 border border-ocean-500/25 text-ocean-300 hover:bg-ocean-500/20'
    : 'btn-ocean text-white'

  return (
    <div>
      <button
        onClick={handleClick}
        disabled={disabled || busy}
        className={`${baseClass} ${variantClass}`}
      >
        {busy && (
          <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.3"/>
            <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
          </svg>
        )}
        {busy ? (isPending ? 'Confirm in wallet…' : 'Processing…') : children}
      </button>
      {writeError && (
        <p className="mt-2 text-xs text-red-400 font-mono truncate">{writeError.shortMessage || writeError.message}</p>
      )}
      {isSuccess && (
        <p className="mt-2 text-xs text-emerald-400 font-mono">✓ Transaction confirmed</p>
      )}
    </div>
  )
}

/* ── Section header ─────────────────────────────────────────────────────── */
export function SectionHeader({ title, subtitle }) {
  return (
    <div className="mb-6">
      <h2 className="text-xl font-bold text-ocean-50">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-ocean-300/60">{subtitle}</p>}
    </div>
  )
}

/* ── Empty state ────────────────────────────────────────────────────────── */
export function EmptyState({ icon, title, sub }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="text-4xl mb-3 opacity-30">{icon}</div>
      <div className="text-ocean-200/60 font-medium">{title}</div>
      {sub && <div className="text-xs text-ocean-300/40 mt-1">{sub}</div>}
    </div>
  )
}

/* ── Input ──────────────────────────────────────────────────────────────── */
export function Input({ label, value, onChange, placeholder, mono, hint }) {
  return (
    <div>
      {label && <label className="block text-xs font-medium text-ocean-300/70 mb-1.5 uppercase tracking-wide">{label}</label>}
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`input-ocean w-full rounded-xl px-4 py-3 text-sm ${mono ? 'font-mono' : ''}`}
      />
      {hint && <p className="mt-1.5 text-xs text-ocean-300/40">{hint}</p>}
    </div>
  )
}

/* ── Alert ──────────────────────────────────────────────────────────────── */
export function Alert({ type = 'info', children }) {
  const styles = {
    info:    'bg-ocean-600/15 border-ocean-600/35 text-ocean-200',
    warning: 'bg-amber-500/15 border-amber-500/35 text-amber-200',
    error:   'bg-red-500/15   border-red-500/35   text-red-200',
    success: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200',
  }
  return (
    <div className={`rounded-xl border px-4 py-3 text-sm ${styles[type]}`}>
      {children}
    </div>
  )
}
