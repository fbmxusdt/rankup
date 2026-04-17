import { useState } from 'react'
import { useAccount, useReadContract, useChainId } from 'wagmi'
import { CONTRACT_ADDRESS, CONTRACT_ABI, USDT_ABI, USDT_ADDRESSES } from '../contract'
import { fmt, shortAddr, rankLabel, countdown, parseUsdt } from '../utils'
import { TxButton, SectionHeader, Input, Alert, StatCard } from '../components/UI'
import { isAddress, maxUint256 } from 'viem'

const TABS = [
  { id: 'stats',    label: 'Stats',          icon: '◈' },
  { id: 'sale',     label: 'Process Sale',   icon: '⚡' },
  { id: 'member',   label: 'Member Editor',  icon: '✎' },
  { id: 'demotion', label: 'Demotion',       icon: '↓' },
  { id: 'revenue',  label: 'Revenue',        icon: '💰' },
  { id: 'lookup',   label: 'Lookup',         icon: '🔍' },
]

const SKIP = '115792089237316195423570985008687907853269984665640564039457584007913129639935'

function AdminGate({ owner, address, children }) {
  if (!address) return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-5xl mb-4">🔒</div>
      <h2 className="text-xl font-bold text-ocean-100 mb-2">Connect Wallet</h2>
      <p className="text-ocean-300/60 text-sm">Connect your wallet to access admin.</p>
    </div>
  )
  if (owner && address.toLowerCase() !== owner.toLowerCase()) return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-6xl mb-4">🚫</div>
      <h2 className="text-xl font-bold text-red-400 mb-2">Access Denied</h2>
      <p className="text-ocean-300/60 text-sm max-w-sm">This panel is restricted to the contract owner.</p>
      <div className="mt-3 glass rounded-xl px-4 py-2 text-xs font-mono text-ocean-300/40">Connected: {shortAddr(address)}</div>
      {owner&&<div className="mt-2 glass rounded-xl px-4 py-2 text-xs font-mono text-ocean-300/40">Owner: {shortAddr(owner)}</div>}
    </div>
  )
  return children
}

function AdminApprove({ address: addr, usdtAddress, amount, label, functionName, args, onSuccess }) {
  const { data: allowance, refetch } = useReadContract({ address: usdtAddress, abi: USDT_ABI, functionName: 'allowance', args: [addr, CONTRACT_ADDRESS], enabled: !!addr && !!usdtAddress, watch: true })
  const needsApproval = !allowance || allowance < amount
  if (needsApproval) return (
    <div className="space-y-3">
      <Alert type="warning">Approve USDT spending before {label}.</Alert>
      <TxButton abi={USDT_ABI} address={usdtAddress} functionName="approve" args={[CONTRACT_ADDRESS, maxUint256]} onSuccess={()=>refetch()} variant="ghost">Approve USDT →</TxButton>
    </div>
  )
  return <TxButton abi={CONTRACT_ABI} address={CONTRACT_ADDRESS} functionName={functionName} args={args} onSuccess={onSuccess} variant="danger">{label}</TxButton>
}

export default function Admin() {
  const { address } = useAccount()
  const chainId = useChainId()
  const [tab, setTab] = useState('stats')
  const usdtAddress = USDT_ADDRESSES[chainId] ?? USDT_ADDRESSES[56]

  // Sale
  const [buyerAddr, setBuyerAddr] = useState('')
  const [saleAmt,   setSaleAmt  ] = useState('')

  // Member editor
  const [editAddr,             setEditAddr           ] = useState('')
  const [editWalletBal,        setEditWalletBal      ] = useState('')
  const [editWalletCap,        setEditWalletCap      ] = useState('')
  const [editWalletIncome,     setEditWalletIncome   ] = useState('')
  const [editPersonalVol,      setEditPersonalVol    ] = useState('')
  const [editGroupVol,         setEditGroupVol       ] = useState('')
  const [editDirectRef,        setEditDirectRef      ] = useState('')
  const [editRank,             setEditRank           ] = useState('')
  const [editCooldown,         setEditCooldown       ] = useState('')
  const [editR1,               setEditR1             ] = useState('')
  const [editR2,               setEditR2             ] = useState('')
  const [editPassiveIncome,    setEditPassiveIncome  ] = useState('')
  const [editPassiveCooldown,  setEditPassiveCooldown] = useState('')

  // Demotion / Revenue / Lookup
  const [demoteAddr,      setDemoteAddr     ] = useState('')
  const [revAmt,          setRevAmt         ] = useState('')
  const [recoverTo,       setRecoverTo      ] = useState('')
  const [recoverAmt,      setRecoverAmt     ] = useState('')
  const [lookupAddr,      setLookupAddr     ] = useState('')
  // Funding config
  const [leverageAddr,    setLeverageAddr   ] = useState('')
  const [leveragePct,     setLeveragePct    ] = useState('')
  const [liquidityAddr,   setLiquidityAddr  ] = useState('')
  const [liquidityPct,    setLiquidityPct   ] = useState('')
  const [newMinUpgrade,   setNewMinUpgrade  ] = useState('')
  const [slippageBps,     setSlippageBps    ] = useState('')
  // Admin deposit for buyer
  const [buyerDepositAddr,setBuyerDepositAddr] = useState('')
  const [buyerDepositAmt, setBuyerDepositAmt ] = useState('')

  // Reads
  const { data: owner } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'owner' })
  const { data: cStats,   refetch: refetchStats   } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getContractStats',   watch: true })
  const { data: cFinance, refetch: refetchFinance } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getContractFinance', watch: true })
  const { data: liquidity } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'availableLiquidity', watch: true })
  const { data: fundingConfig } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getFundingConfig' })

  const { data: lookupMember  } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getMemberInfo',      args: [lookupAddr], enabled: isAddress(lookupAddr) })
  const { data: lookupWallet  } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getWalletData',      args: [lookupAddr], enabled: isAddress(lookupAddr) })
  const { data: lookupPassive } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getPassiveData',     args: [lookupAddr], enabled: isAddress(lookupAddr) })
  const { data: lookupPreview } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'previewPassiveReward', args: [lookupAddr], enabled: isAddress(lookupAddr) })
  const { data: lookupSlots   } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getUniLevelQualification', args: [lookupAddr], enabled: isAddress(lookupAddr) })
  const { data: lookupActive  } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'isLeadershipActive', args: [lookupAddr], enabled: isAddress(lookupAddr) })

  const isOwner = !!address && !!owner && address.toLowerCase() === owner.toLowerCase()

  // toRaw: converts USDT string → 18-decimal BigInt string for struct editors (pass '' to skip with SKIP sentinel)
  const toRaw    = (v) => v.trim() === '' ? SKIP : String(Math.floor(parseFloat(v) * 1e18))
  const toInt    = (v) => v.trim() === '' ? SKIP : v.trim()
  const saleRaw         = parseUsdt(saleAmt)
  const revRaw          = parseUsdt(revAmt)
  const recRaw          = parseUsdt(recoverAmt)
  const buyerDepositRaw = parseUsdt(buyerDepositAmt)

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold uppercase tracking-widest text-red-400 font-mono">⚠ Admin Panel</span>
              {isOwner&&<span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">Owner Verified</span>}
            </div>
            <h1 className="text-2xl font-extrabold text-white" style={{ letterSpacing: '-0.02em' }}>Contract Administration</h1>
            <p className="text-xs text-ocean-300/40 mt-0.5 font-mono">rankUp · {shortAddr(CONTRACT_ADDRESS)}</p>
          </div>
          {owner&&<div className="glass rounded-xl px-4 py-2"><div className="text-xs text-ocean-300/40">Owner</div><div className="text-sm font-mono text-ocean-200">{shortAddr(owner)}</div></div>}
        </div>

        <AdminGate owner={owner} address={address}>

          <div className="flex gap-1 mb-8 glass rounded-2xl p-1.5 overflow-x-auto">
            {TABS.map(({id,label,icon})=>(
              <button key={id} onClick={()=>setTab(id)}
                className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex-1 justify-center
                  ${tab===id?'bg-red-500/15 text-red-200 border border-red-500/25':'text-ocean-300/50 hover:text-ocean-300 hover:bg-ocean-500/10'}`}>
                {icon} {label}
              </button>
            ))}
          </div>

          {/* ── STATS ── */}
          {tab === 'stats' && (cStats || cFinance) && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label:'Total Members',       value: cStats?.[0]?.toString()     },
                  { label:'Total Subscribed',    value: `$${fmt(cStats?.[1]??0n)}`   },
                  { label:'Referral Bonuses (A)',value: `$${fmt(cStats?.[2]??0n)}`   },
                  { label:'Leadership (C)',       value: `$${fmt(cStats?.[3]??0n)}`   },
                  { label:'Unilevel (B)',         value: `$${fmt(cStats?.[4]??0n)}`   },
                  { label:'Passive (D)',          value: `$${fmt(cStats?.[5]??0n)}`   },
                  { label:'Total Withdrawn',     value: `$${fmt(cStats?.[6]??0n)}`   },
                  { label:'Forfeited',           value: `$${fmt(cFinance?.[0]??0n)}`  },
                  { label:'Pending Liabilities', value: `$${fmt(cFinance?.[1]??0n)}`  },
                  { label:'Revenue Deposited',   value: `$${fmt(cFinance?.[2]??0n)}`  },
                ].map(s=><StatCard key={s.label} {...s} />)}
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="glass rounded-2xl p-5 border border-emerald-500/20">
                  <div className="text-xs text-ocean-300/50 uppercase tracking-wide mb-1">Platform Revenue</div>
                  <div className="text-3xl font-bold font-mono text-emerald-300">${fmt(cFinance?.[4]??0n)}</div>
                  <div className="text-xs text-ocean-300/40 mt-1">subscribed − all bonuses − forfeited</div>
                </div>
                <div className="glass rounded-2xl p-5 border border-ocean-500/20">
                  <div className="text-xs text-ocean-300/50 uppercase tracking-wide mb-1">Contract USDT Balance</div>
                  <div className="text-3xl font-bold font-mono text-ocean-300">${fmt(cFinance?.[3]??0n)}</div>
                </div>
                <div className="glass rounded-2xl p-5 border border-purple-500/20">
                  <div className="text-xs text-ocean-300/50 uppercase tracking-wide mb-1">Available Liquidity</div>
                  <div className="text-3xl font-bold font-mono text-purple-300">${fmt(liquidity??0n)}</div>
                  <div className="text-xs text-ocean-300/40 mt-1">above liabilities</div>
                </div>
              </div>
              <div className={`glass rounded-2xl p-5 border ${(cFinance?.[3]??0n)>=(cFinance?.[1]??0n)?'border-emerald-500/30':'border-red-500/40'}`}>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{(cFinance?.[3]??0n)>=(cFinance?.[1]??0n)?'✅':'🚨'}</span>
                  <div>
                    <div className={`font-bold text-sm ${(cFinance?.[3]??0n)>=(cFinance?.[1]??0n)?'text-emerald-300':'text-red-300'}`}>
                      {(cFinance?.[3]??0n)>=(cFinance?.[1]??0n)?'Contract is Solvent':'WARNING: Underfunded'}
                    </div>
                    <div className="text-xs text-ocean-300/50">Balance <span className="font-mono">${fmt(cFinance?.[3]??0n)}</span> vs Liabilities <span className="font-mono">${fmt(cFinance?.[1]??0n)}</span></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── PROCESS SALE ── */}
          {tab === 'sale' && (
            <div className="max-w-lg space-y-4">
              <SectionHeader title="Admin Process Sale" subtitle="Trigger a subscription on behalf of any registered buyer. USDT pulled from owner wallet." />
              <Alert type="error">High-risk. Distributes USDT bonuses irreversibly.</Alert>
              <div className="glass rounded-2xl p-6 space-y-5">
                <Input label="Buyer Address" value={buyerAddr} onChange={setBuyerAddr} placeholder="0x..." mono />
                {buyerAddr&&!isAddress(buyerAddr)&&<Alert type="error">Invalid address.</Alert>}
                <Input label="USDT Amount" value={saleAmt} onChange={setSaleAmt} placeholder="Min 10 USDT" />
                {saleRaw&&isAddress(buyerAddr)&&(
                  <AdminApprove address={address} usdtAddress={usdtAddress} amount={saleRaw}
                    label="⚡ Confirm Admin Sale" functionName="adminProcessSale" args={[buyerAddr,saleRaw]} onSuccess={refetchStats} />
                )}
              </div>
            </div>
          )}

          {/* ── MEMBER EDITOR ── */}
          {tab === 'member' && (
            <div className="max-w-2xl space-y-5">
              <SectionHeader title="Member Editor" subtitle="Three separate transactions — one per struct. Leave blank to skip a field (pass max uint256). USDT amounts in whole numbers." />
              <Alert type="warning">Parent/sponsor is immutable. Split into 3 calls to avoid stack-too-deep. Call each independently.</Alert>

              {/* Shared address input */}
              <div className="glass rounded-2xl p-5">
                <div className="text-xs font-bold uppercase tracking-widest text-ocean-300/70 mb-3 font-mono">Target Member</div>
                <Input label="Member Address *" value={editAddr} onChange={setEditAddr} placeholder="0x..." mono
                  hint="All three update functions below operate on this address." />
                {editAddr && !isAddress(editAddr) && <Alert type="error">Invalid address format.</Alert>}
              </div>

              {/* ── 1. WalletData ── */}
              <div className="glass rounded-2xl p-5 border border-pink-500/20">
                <div className="text-xs font-bold uppercase tracking-widest text-pink-300 mb-1 font-mono">① WalletData</div>
                <div className="text-xs text-ocean-300/40 mb-4 font-mono">adminUpdateWallet(user, balance, capping, totalIncome)</div>
                <div className="grid sm:grid-cols-3 gap-3 mb-4">
                  <Input label="Balance"      value={editWalletBal}    onChange={setEditWalletBal}    placeholder="skip (blank)" />
                  <Input label="Capping"       value={editWalletCap}    onChange={setEditWalletCap}    placeholder="skip (blank)" />
                  <Input label="Total Income"  value={editWalletIncome} onChange={setEditWalletIncome} placeholder="skip (blank)" />
                </div>
                <TxButton
                  abi={CONTRACT_ABI} address={CONTRACT_ADDRESS}
                  functionName="adminUpdateWallet"
                  args={[editAddr, toRaw(editWalletBal), toRaw(editWalletCap), toRaw(editWalletIncome)]}
                  disabled={!isAddress(editAddr)} variant="danger"
                >
                  ① Update WalletData
                </TxButton>
              </div>

              {/* ── 2. Member Network ── */}
              <div className="glass rounded-2xl p-5 border border-ocean-500/20">
                <div className="text-xs font-bold uppercase tracking-widest text-ocean-300 mb-1 font-mono">② Member Network</div>
                <div className="text-xs text-ocean-300/40 mb-4 font-mono">adminUpdateMemberNetwork(user, personalVol, groupVol, …)</div>
                <div className="grid sm:grid-cols-2 gap-3 mb-4">
                  <Input label="Personal Volume" value={editPersonalVol} onChange={setEditPersonalVol} placeholder="skip (blank)" />
                  <Input label="Group Volume"    value={editGroupVol}    onChange={setEditGroupVol}    placeholder="skip (blank)" />
                  <Input label="Direct Ref Vol"  value={editDirectRef}   onChange={setEditDirectRef}   placeholder="skip (blank)" />
                  <Input label="Rank (0/1/2)"    value={editRank}        onChange={setEditRank}        placeholder="skip (blank)" />
                  <Input label="Cooldown (unix)" value={editCooldown}    onChange={setEditCooldown}    placeholder="skip (blank)" />
                  <Input label="Direct R1 Count" value={editR1}          onChange={setEditR1}          placeholder="skip (blank)" />
                  <Input label="Direct R2 Count" value={editR2}          onChange={setEditR2}          placeholder="skip (blank)" />
                </div>
                <TxButton
                  abi={CONTRACT_ABI} address={CONTRACT_ADDRESS}
                  functionName="adminUpdateMemberNetwork"
                  args={[editAddr, toRaw(editPersonalVol), toRaw(editGroupVol), toRaw(editDirectRef), toInt(editRank), toInt(editCooldown), toInt(editR1), toInt(editR2)]}
                  disabled={!isAddress(editAddr)} variant="danger"
                >
                  ② Update Member Network
                </TxButton>
              </div>

              {/* ── 3. PassiveData ── */}
              <div className="glass rounded-2xl p-5 border border-emerald-500/20">
                <div className="text-xs font-bold uppercase tracking-widest text-emerald-300 mb-1 font-mono">③ PassiveData</div>
                <div className="text-xs text-ocean-300/40 mb-4 font-mono">adminUpdatePassive(user, totalIncome, coolDown)</div>
                <div className="text-xs text-ocean-300/30 mb-3 leading-relaxed">
                  Note: <span className="text-ocean-300/50 font-mono">passive.totalEquity</span> is auto-maintained by the contract via equity tranches.
                  The rate denominator is <span className="text-cyan-300/70 font-mono">member.directReferralVolume</span> — adjust via Member Network above if needed.
                </div>
                <div className="grid sm:grid-cols-2 gap-3 mb-4">
                  <Input label="Total Income"    value={editPassiveIncome}    onChange={setEditPassiveIncome}    placeholder="skip (blank)" />
                  <Input label="CoolDown (unix)" value={editPassiveCooldown}  onChange={setEditPassiveCooldown}  placeholder="skip (blank)" />
                </div>
                <TxButton
                  abi={CONTRACT_ABI} address={CONTRACT_ADDRESS}
                  functionName="adminUpdatePassive"
                  args={[editAddr, toRaw(editPassiveIncome), toInt(editPassiveCooldown)]}
                  disabled={!isAddress(editAddr)} variant="danger"
                >
                  ③ Update PassiveData
                </TxButton>
              </div>
            </div>
          )}

          {/* ── DEMOTION ── */}
          {tab === 'demotion' && (
            <div className="max-w-lg space-y-4">
              <SectionHeader title="Apply Demotion" subtitle="Force demotion check. No-op if cooldown is still active." />
              <Alert type="info">Safe to call anytime — only fires if cooldown has expired.</Alert>
              <div className="glass rounded-2xl p-6 space-y-5">
                <Input label="Member Address" value={demoteAddr} onChange={setDemoteAddr} placeholder="0x..." mono />
                {demoteAddr&&!isAddress(demoteAddr)&&<Alert type="error">Invalid address.</Alert>}
                <TxButton abi={CONTRACT_ABI} address={CONTRACT_ADDRESS} functionName="adminApplyDemotion"
                  args={[demoteAddr]} disabled={!isAddress(demoteAddr)} variant="ghost">
                  Apply Demotion →
                </TxButton>
                <div className="text-xs text-ocean-300/40 space-y-1 pt-2 border-t border-ocean-600/20">
                  <p>• <strong className="text-ocean-300/60">R2 expired</strong> → R1 + active period reset (ACTIVE_PERIOD = 30 days)</p>
                  <p>• <strong className="text-ocean-300/60">R1 expired</strong> → R0 + no cooldown reset</p>
                </div>
              </div>
            </div>
          )}

          {/* ── REVENUE ── */}
          {tab === 'revenue' && (
            <div className="max-w-xl space-y-5">
              <SectionHeader title="Revenue, Funding & Config" subtitle="Manage funding wallets, deposit liquidity, recover platform margin." />

              {/* Funding config */}
              <div className="glass rounded-2xl p-5 border border-cyan-500/20">
                <div className="text-sm font-bold text-cyan-300 mb-1">Funding Wallet Config</div>
                <p className="text-xs text-ocean-300/50 mb-4">Set leverage and liquidity wallet addresses and their split percentages (basis points: 10000 = 100%).</p>
                {fundingConfig && (
                  <div className="grid grid-cols-2 gap-2 mb-4 text-xs font-mono">
                    {[['Leverage Addr', shortAddr(fundingConfig[0])],['Leverage %', `${Number(fundingConfig[1])/100}%`],['Liquidity Addr', shortAddr(fundingConfig[2])],['Liquidity %', `${Number(fundingConfig[3])/100}%`],['Slippage', `${Number(fundingConfig[4])/100}%`]].map(([l,v])=>(
                      <div key={l} className="bg-navy-800/50 rounded-lg p-2"><div className="text-ocean-300/40 mb-0.5 text-xs">{l}</div><div className="text-ocean-200">{v}</div></div>
                    ))}
                  </div>
                )}
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <Input label="Leverage Address" value={leverageAddr} onChange={setLeverageAddr} placeholder="0x..." mono />
                    <Input label="Leverage % (bps)" value={leveragePct}  onChange={setLeveragePct}  placeholder="5000 = 50%" />
                  </div>
                  <TxButton abi={CONTRACT_ABI} address={CONTRACT_ADDRESS} functionName="setLeverageWallet"
                    args={[leverageAddr, leveragePct ? BigInt(leveragePct) : 0n]}
                    disabled={!isAddress(leverageAddr) || !leveragePct} variant="ghost">
                    Set Leverage Wallet
                  </TxButton>
                  <div className="grid grid-cols-2 gap-2">
                    <Input label="Liquidity Contract Address" value={liquidityAddr} onChange={setLiquidityAddr} placeholder="0x..." mono />
                    <Input label="Liquidity % (bps)" value={liquidityPct}  onChange={setLiquidityPct}  placeholder="1000 = 10%" />
                  </div>
                  <TxButton abi={CONTRACT_ABI} address={CONTRACT_ADDRESS} functionName="setLiquidityContract"
                    args={[liquidityAddr, liquidityPct ? BigInt(liquidityPct) : 0n]}
                    disabled={!isAddress(liquidityAddr) || !liquidityPct} variant="ghost">
                    Set Liquidity Contract
                  </TxButton>
                  <div className="grid grid-cols-2 gap-2">
                    <Input label="New Min Upgrade (USDT)" value={newMinUpgrade} onChange={setNewMinUpgrade} placeholder="e.g. 10" />
                    <div className="flex items-end">
                      <TxButton abi={CONTRACT_ABI} address={CONTRACT_ADDRESS} functionName="setMinimumUpgrade"
                        args={[newMinUpgrade ? BigInt(Math.floor(parseFloat(newMinUpgrade)*1e18)) : 0n]}
                        disabled={!newMinUpgrade || parseFloat(newMinUpgrade) < 5} variant="ghost">
                        Set Min Upgrade
                      </TxButton>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input label="Liquidity Slippage (bps)" value={slippageBps} onChange={setSlippageBps} placeholder="500 = 5%" hint="Max 2000 (20%)" />
                    <div className="flex items-end">
                      <TxButton abi={CONTRACT_ABI} address={CONTRACT_ADDRESS} functionName="setLiquiditySlippage"
                        args={[slippageBps ? Number(slippageBps) : 0]}
                        disabled={!slippageBps || Number(slippageBps) > 2000} variant="ghost">
                        Set Slippage
                      </TxButton>
                    </div>
                  </div>
                </div>
              </div>

              {/* Deposit for buyer */}
              <div className="glass rounded-2xl p-5 border border-ocean-500/20">
                <div className="text-sm font-bold text-ocean-200 mb-1">Deposit USDT for Member</div>
                <p className="text-xs text-ocean-300/50 mb-4">Credit a member's wallet.balance directly. USDT pulled from owner wallet.</p>
                <div className="space-y-3">
                  <Input label="Member Address" value={buyerDepositAddr} onChange={setBuyerDepositAddr} placeholder="0x..." mono />
                  <Input label="Amount (USDT)"  value={buyerDepositAmt}  onChange={setBuyerDepositAmt}  placeholder="e.g. 100" />
                  {buyerDepositRaw && isAddress(buyerDepositAddr) && (
                    <AdminApprove address={address} usdtAddress={usdtAddress} amount={buyerDepositRaw}
                      label="Credit Member Wallet" functionName="adminDepositForBuyer"
                      args={[buyerDepositAddr, buyerDepositRaw]} onSuccess={refetchStats} />
                  )}
                </div>
              </div>

              {/* Deposit liquidity */}
              <div className="glass rounded-2xl p-5">
                <div className="text-sm font-bold text-ocean-100">Deposit Contract Liquidity</div>
                <p className="text-xs text-ocean-300/50 mt-1 mb-4">Add USDT to contract to ensure members can withdraw. Does not trigger funding splits.</p>
                <Input label="Amount (USDT)" value={revAmt} onChange={setRevAmt} placeholder="e.g. 500" />
                {revRaw&&<div className="mt-3"><AdminApprove address={address} usdtAddress={usdtAddress} amount={revRaw} label="💰 Deposit Liquidity" functionName="depositRevenue" args={[revRaw]} onSuccess={refetchStats} /></div>}
              </div>

              {/* Recover excess */}
              <div className="glass rounded-2xl p-5 border border-amber-500/20">
                <div className="text-sm font-bold text-amber-300">Recover Excess USDT</div>
                <p className="text-xs text-ocean-300/50 mt-1 mb-3">Platform margin only — member liabilities protected.</p>
                <div className="flex justify-between text-xs font-mono mb-3">
                  <span className="text-ocean-300/40">Available liquidity</span>
                  <span className="text-ocean-200 font-bold">${fmt(liquidity??0n)}</span>
                </div>
                <div className="space-y-3">
                  <Input label="To Address"    value={recoverTo}  onChange={setRecoverTo}  placeholder="0x..." mono />
                  <Input label="Amount (USDT)" value={recoverAmt} onChange={setRecoverAmt} placeholder="max: available liquidity" />
                  <TxButton abi={CONTRACT_ABI} address={CONTRACT_ADDRESS} functionName="recoverExcessUsdt"
                    args={[recoverTo, recRaw??0n]} disabled={!isAddress(recoverTo)||!recRaw} variant="danger">
                    ↑ Recover USDT
                  </TxButton>
                </div>
              </div>
            </div>
          )}

          {/* ── LOOKUP ── */}
          {tab === 'lookup' && (
            <div className="space-y-4">
              <SectionHeader title="Full Member Lookup" subtitle="Read all on-chain data for any address." />
              <div className="max-w-xl">
                <Input label="Member Address" value={lookupAddr} onChange={setLookupAddr} placeholder="0x..." mono />
              </div>
              {isAddress(lookupAddr) && lookupMember && (
                <div className="grid lg:grid-cols-3 gap-4 max-w-5xl">
                  {/* Network */}
                  <div className="glass rounded-2xl p-5">
                    <div className="text-xs font-medium text-ocean-200/60 uppercase tracking-wider mb-3">Member Network</div>
                    {[['Sponsor',shortAddr(lookupMember.parent)],['Rank',`${rankLabel(lookupMember.rank)} (R${Number(lookupMember.rank)})`],['Personal Vol',`$${fmt(lookupMember.personalVolume)}`],['Group Vol',`$${fmt(lookupMember.groupVolume)}`],['Direct Ref',`$${fmt(lookupMember.directReferralVolume)}`],['Cooldown',lookupMember.cooldownUntil>0n?countdown(lookupMember.cooldownUntil):'—'],['D. R1',lookupMember.directRank1Count?.toString()],['D. R2',lookupMember.directRank2Count?.toString()],['Subs',lookupMember.totalSubscriptions?.toString()],['Reg.',lookupMember.registeredAt>0n?new Date(Number(lookupMember.registeredAt)*1000).toLocaleDateString():'—']].map(([l,v])=>(
                      <div key={l} className="flex justify-between text-xs py-1.5 border-b border-ocean-600/10 last:border-0">
                        <span className="text-ocean-300/50">{l}</span><span className="font-mono text-ocean-200">{v}</span>
                      </div>
                    ))}
                  </div>
                  {/* Wallet */}
                  <div className="glass rounded-2xl p-5">
                    <div className="text-xs font-medium text-ocean-200/60 uppercase tracking-wider mb-3">WalletData</div>
                    {[['Balance',`$${fmt(lookupWallet?.balance??0n)}`],['Capping',`$${fmt(lookupWallet?.capping??0n)}`],['Total Income',`$${fmt(lookupWallet?.totalIncome??0n)}`],['Leadership',lookupActive?'✓ Active':'✗ Inactive'],['Unilevel Slots',`${Number(lookupSlots??0)}/10`]].map(([l,v])=>(
                      <div key={l} className="flex justify-between text-xs py-1.5 border-b border-ocean-600/10 last:border-0">
                        <span className="text-ocean-300/50">{l}</span><span className="font-mono text-ocean-200">{v}</span>
                      </div>
                    ))}
                    <div className="mt-3 grid grid-cols-5 gap-1">
                      {Array.from({length:10},(_,i)=>{const q=Number(lookupSlots??0)>=(i+1);return(
                        <div key={i} className={`rounded text-center text-xs font-mono py-1 font-bold ${q?'bg-ocean-500/25 text-ocean-300':'bg-navy-800/50 text-navy-500'}`}>{i+2}</div>
                      )})}
                    </div>
                  </div>
                  {/* Passive */}
                  <div className="space-y-3">
                    <div className="glass rounded-2xl p-5">
                      <div className="text-xs font-medium text-ocean-200/60 uppercase tracking-wider mb-3">PassiveData</div>
                      {[['Total Equity',`$${fmt(lookupPassive?.totalEquity??0n)}`],['Passive Income',`$${fmt(lookupPassive?.totalIncome??0n)}`],['Last Claim',lookupPassive?.coolDown>0n?new Date(Number(lookupPassive.coolDown)*1000).toLocaleDateString():'—'],['Claimable',`$${fmt(lookupPreview?.[4]??0n)}`],['Rate',`${(Number(lookupPreview?.[1]??0n)/100).toFixed(2)}%/day`]].map(([l,v])=>(
                        <div key={l} className="flex justify-between text-xs py-1.5 border-b border-ocean-600/10 last:border-0">
                          <span className="text-ocean-300/50">{l}</span><span className="font-mono text-ocean-200">{v}</span>
                        </div>
                      ))}
                    </div>
                    <div className="glass rounded-2xl p-4 space-y-2">
                      <div className="text-xs text-ocean-300/50 mb-2">Quick Actions</div>
                      <TxButton abi={CONTRACT_ABI} address={CONTRACT_ADDRESS} functionName="adminApplyDemotion" args={[lookupAddr]} variant="ghost">Check/Apply Demotion</TxButton>
                    </div>
                  </div>
                </div>
              )}
              {isAddress(lookupAddr) && !lookupMember && (
                <Alert type="info">No member data found. This address may not be registered.</Alert>
              )}
            </div>
          )}

        </AdminGate>
      </div>
    </div>
  )
}
