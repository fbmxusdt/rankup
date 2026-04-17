import { formatUnits } from 'viem'

// BEP20 USDT on BSC uses 18 decimals (unlike Ethereum USDT which uses 6)
export const USDT_DECIMALS = 18

// Format USDT (18 decimals) to human-readable
export const fmt = (raw, dec = USDT_DECIMALS, digits = 2) => {
  if (!raw && raw !== 0n) return '—'
  const n = typeof raw === 'bigint' ? raw : BigInt(raw)
  return Number(formatUnits(n, dec)).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

// Parse a human-readable USDT amount string to BigInt (18 decimals)
export const parseUsdt = (str) => {
  const n = parseFloat(str)
  if (!n || isNaN(n) || n <= 0) return null
  return BigInt(Math.floor(n * 1e18))
}

// Short address
export const shortAddr = (addr) =>
  addr ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : '—'

// Rank label
export const rankLabel = (rank) => {
  const r = Number(rank)
  if (r === 2) return 'Senior Leader'
  if (r === 1) return 'Leader'
  return 'Unranked'
}

export const rankClass = (rank) => {
  const r = Number(rank)
  if (r === 2) return 'rank-2'
  if (r === 1) return 'rank-1'
  return 'rank-0'
}

// Countdown from timestamp
export const countdown = (ts) => {
  const secs = Number(ts) - Math.floor(Date.now() / 1000)
  if (secs <= 0) return 'Expired'
  const d = Math.floor(secs / 86400)
  const h = Math.floor((secs % 86400) / 3600)
  const m = Math.floor((secs % 3600) / 60)
  if (d > 0) return `${d}d ${h}h remaining`
  if (h > 0) return `${h}h ${m}m remaining`
  return `${m}m remaining`
}

// Percentage 0–100 for progress bars (18 decimal safe)
export const capPct = (earned, cap) => {
  if (!cap || cap === 0n) return 0
  const pct = (Number(formatUnits(earned, USDT_DECIMALS)) / Number(formatUnits(cap, USDT_DECIMALS))) * 100
  return Math.min(100, pct)
}
