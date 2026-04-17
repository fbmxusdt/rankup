import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAccount, useConnect, useDisconnect, useChainId, useReadContract } from 'wagmi'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../contract'
import { shortAddr } from '../utils'

export default function Navbar() {
  const { address, isConnected } = useAccount()
  const { connect, connectors }  = useConnect()
  const { disconnect }           = useDisconnect()
  const chainId                  = useChainId()
  const location                 = useLocation()
  const [showWallets, setShowWallets] = useState(false)
  const [showMenu,    setShowMenu   ] = useState(false)

  // Read contract owner to gate admin link
  const { data: ownerAddr } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi:     CONTRACT_ABI,
    functionName: 'owner',
  })

  const isOwner = !!address && !!ownerAddr &&
    address.toLowerCase() === ownerAddr.toLowerCase()

  const chainLabel = {
    56:    'BSC',
    97:    'BSC Test',
    1:     'ETH',
    31337: 'Local',
  }[chainId] ?? `#${chainId}`

  const baseLinks = [
    { to: '/',          label: 'Home'      },
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/swap',      label: '⇄ Swap'   },
  ]
  // Admin link only visible when owner wallet is connected
  const navLinks = isOwner
    ? [...baseLinks, { to: '/admin', label: 'Admin' }]
    : baseLinks

  const isActive = (p) => p === '/' ? location.pathname === '/' : location.pathname.startsWith(p)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-bright border-b border-ocean-600/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg btn-ocean flex items-center justify-center flex-shrink-0">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M9 2L15.5 6V12L9 16L2.5 12V6L9 2Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
              <circle cx="9" cy="9" r="2.5" fill="white" fillOpacity="0.5"/>
              <path d="M6 9h-2M14 9h-2M9 6V4M9 14v-2" stroke="white" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
          </div>
          <span className="font-bold text-ocean-100 text-lg tracking-tight">
            rank<span className="text-ocean-400">Up</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(({ to, label }) => (
            <Link
              key={to} to={to}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                ${isActive(to)
                  ? 'bg-ocean-500/15 text-ocean-300 border border-ocean-500/30'
                  : 'text-ocean-200/70 hover:text-ocean-200 hover:bg-ocean-500/10'
                }
                ${to === '/admin' ? 'text-red-400/80 hover:text-red-300 hover:bg-red-500/10' : ''}
                ${to === '/swap'  ? '!text-cyan-300 hover:!text-cyan-200 hover:!bg-cyan-500/10' : ''}
              `}
            >
              {to === '/admin' && <span className="mr-1 text-xs">⚙</span>}
              {label}
            </Link>
          ))}
        </div>

        {/* Wallet */}
        <div className="flex items-center gap-3">
          {isConnected ? (
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass border border-ocean-600/20 text-xs font-mono text-ocean-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {chainLabel}
              </div>
              <button
                onClick={() => disconnect()}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg glass border border-ocean-600/20 text-sm font-mono text-ocean-300 hover:border-red-500/40 hover:text-red-400 transition-all"
                title="Disconnect"
              >
                <span className="w-2 h-2 rounded-full bg-ocean-400" />
                {shortAddr(address)}
                {isOwner && <span className="text-xs text-amber-400 ml-1">👑</span>}
              </button>
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={() => setShowWallets(!showWallets)}
                className="btn-ocean px-4 py-2 rounded-lg text-sm font-semibold text-white"
              >
                Connect Wallet
              </button>
              {showWallets && (
                <div className="absolute right-0 top-12 glass-bright border border-ocean-600/30 rounded-xl p-2 min-w-52 shadow-ocean-lg z-50">
                  {connectors.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => { connect({ connector: c }); setShowWallets(false) }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-ocean-500/10 text-left text-sm text-ocean-200 transition-colors"
                    >
                      <span className="w-6 h-6 rounded bg-ocean-600/30 flex items-center justify-center text-xs font-bold">{c.name[0]}</span>
                      {c.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-ocean-500/10 text-ocean-300"
            onClick={() => setShowMenu(!showMenu)}
          >
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
              {showMenu
                ? <><path d="M18 6L6 18M6 6l12 12"/></>
                : <><path d="M3 6h18M3 12h18M3 18h18"/></>
              }
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {showMenu && (
        <div className="md:hidden border-t border-ocean-600/20 px-4 py-3 space-y-1">
          {navLinks.map(({ to, label }) => (
            <Link
              key={to} to={to}
              onClick={() => setShowMenu(false)}
              className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors
                ${isActive(to) ? 'nav-active' : 'text-ocean-200/70 hover:text-ocean-200 hover:bg-ocean-500/10'}
                ${to === '/admin' ? '!text-red-400' : ''}
                ${to === '/swap'  ? '!text-cyan-300' : ''}
              `}
            >
              {to === '/admin' && '⚙ '}{label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  )
}
