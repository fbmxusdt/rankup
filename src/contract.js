// ─────────────────────────────────────────────────────────────────────────────
//  C&C Rewards — Contract config
//  IMPORTANT: BEP20 USDT on BSC uses 18 decimals (not 6 like Ethereum USDT)
// ─────────────────────────────────────────────────────────────────────────────

export const CONTRACT_ADDRESS = '0x55757585f680999BE581B2c379CCF46509221127'

export const USDT_ADDRESSES = {
  56:    '0x55d398326f99059fF775485246999027B3197955', // BSC Mainnet — 18 decimals
  97:    '0x337610d27c682E347C9cD60BD4b3b107C9d34dDd', // BSC Testnet — 18 decimals
  31337: '0x0000000000000000000000000000000000000000', // Hardhat (deploy your own)
}

// BEP20 USDT decimals — used for display formatting throughout the DApp
export const USDT_DECIMALS = 18

export const USDT_ABI = [
  { name: 'balanceOf', type: 'function', stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }], outputs: [{ type: 'uint256' }] },
  { name: 'allowance', type: 'function', stateMutability: 'view',
    inputs: [{ name: 'owner', type: 'address' }, { name: 'spender', type: 'address' }], outputs: [{ type: 'uint256' }] },
  { name: 'approve',   type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: 'spender', type: 'address' }, { name: 'amount', type: 'uint256' }], outputs: [{ type: 'bool' }] },
  { name: 'Transfer', type: 'event', inputs: [{ name: 'from', type: 'address', indexed: true }, { name: 'to', type: 'address', indexed: true }, { name: 'value', type: 'uint256', indexed: false }] },
]

export const CONTRACT_ABI = [
  // ── Constants ────────────────────────────────────────────────────────────
  { name: 'MIN_SUBSCRIPTION',         type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'INCOME_CAP_MULTIPLIER',    type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'BASIS_POINTS',             type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'PASSIVE_FLOOR_BPS',        type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'PASSIVE_CEIL_BPS',         type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'ACTIVE_PERIOD',           type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'WITHDRAWAL_COOLDOWN',      type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'USDT',                     type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },

  // ── Ownable ──────────────────────────────────────────────────────────────
  { name: 'owner',             type: 'function', stateMutability: 'view',       inputs: [], outputs: [{ type: 'address' }] },
  { name: 'transferOwnership', type: 'function', stateMutability: 'nonpayable', inputs: [{ name: 'newOwner', type: 'address' }], outputs: [] },
  { name: 'renounceOwnership', type: 'function', stateMutability: 'nonpayable', inputs: [], outputs: [] },

  // ── Security state ────────────────────────────────────────────────────────
  { name: 'lastCallBlock', type: 'function', stateMutability: 'view', inputs: [{ name: '', type: 'address' }], outputs: [{ type: 'uint256' }] },
  { name: 'lastCallTime',  type: 'function', stateMutability: 'view', inputs: [{ name: '', type: 'address' }], outputs: [{ type: 'uint256' }] },

  // ── Member (network data) ─────────────────────────────────────────────────
  {
    name: 'getMemberInfo', type: 'function', stateMutability: 'view',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [{
      name: '', type: 'tuple',
      components: [
        { name: 'parent',               type: 'address'   },
        { name: 'balance',              type: 'uint256'   }, // claimable leadership balance (Module C)
        { name: 'totalIncome',          type: 'uint256'   }, // lifetime leadership earnings
        { name: 'coolDown',             type: 'uint256'   }, // last credit/claim timestamp
        { name: 'groupVolume',          type: 'uint256'   },
        { name: 'personalVolume',       type: 'uint256'   },
        { name: 'directReferralVolume', type: 'uint256'   },
        { name: 'rank',                 type: 'uint256'   },
        { name: 'activeUntil',          type: 'uint256'   }, // leadership rank expiry
        { name: 'directRank1Count',     type: 'uint256'   },
        { name: 'directRank2Count',     type: 'uint256'   },
        { name: 'totalSubscriptions',   type: 'uint256'   },
        { name: 'registeredAt',         type: 'uint256'   },
        { name: 'children',             type: 'address[]' },
      ],
    }],
  },
  // Tree view functions
  { name: 'getChildrenCount', type: 'function', stateMutability: 'view',
    inputs:  [{ name: 'user', type: 'address' }],
    outputs: [{ type: 'uint256' }] },
  { name: 'getAllChildren', type: 'function', stateMutability: 'view',
    inputs:  [{ name: '_user', type: 'address' }],
    outputs: [{ type: 'address[]' }] },
  { name: 'getChildren', type: 'function', stateMutability: 'view',
    inputs:  [{ name: '_user', type: 'address' }, { name: '_startIndex', type: 'uint256' }, { name: '_count', type: 'uint256' }],
    outputs: [{ name: 'childrenBatch', type: 'address[]' }] },

  // ── WalletData ────────────────────────────────────────────────────────────
  {
    name: 'getWalletData', type: 'function', stateMutability: 'view',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [{
      name: '', type: 'tuple',
      components: [
        { name: 'balance',     type: 'uint256' },
        { name: 'capping',     type: 'uint256' },
        { name: 'totalIncome', type: 'uint256' },
        { name: 'coolDown',    type: 'uint256' },
      ],
    }],
  },

  // ── PassiveData ───────────────────────────────────────────────────────────
  {
    name: 'getPassiveData', type: 'function', stateMutability: 'view',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [{
      name: '', type: 'tuple',
      components: [
        { name: 'totalEquity', type: 'uint256' },
        { name: 'totalIncome', type: 'uint256' },
        { name: 'coolDown',    type: 'uint256' },
      ],
    }],
  },

  // ── UnilevelData ─────────────────────────────────────────────────────────
  {
    name: 'getUnilevelData', type: 'function', stateMutability: 'view',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [{
      name: '', type: 'tuple',
      components: [
        { name: 'balance',     type: 'uint256' },
        { name: 'totalIncome', type: 'uint256' },
        { name: 'coolDown',    type: 'uint256' },
      ],
    }],
  },

  // ── Equity tranche ───────────────────────────────────────────────────────
  {
    name: 'getEquityTranche', type: 'function', stateMutability: 'view',
    inputs: [{ name: 'user', type: 'address' }, { name: 'index', type: 'uint256' }],
    outputs: [{
      name: '', type: 'tuple',
      components: [{ name: 'amount', type: 'uint256' }, { name: 'capping', type: 'uint256' }],
    }],
  },
  { name: 'maxEquityIndex', type: 'function', stateMutability: 'view',
    inputs: [{ name: '', type: 'address' }], outputs: [{ type: 'uint256' }] },

  // ── Passive helpers ──────────────────────────────────────────────────────
  {
    name: 'previewPassiveReward', type: 'function', stateMutability: 'view',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [
      { name: 'grossReward',  type: 'uint256' },
      { name: 'rateBps',      type: 'uint256' },
      { name: 'maturedDays',  type: 'uint256' },
      { name: 'activeEquity', type: 'uint256' },
      { name: 'cappedReward', type: 'uint256' },
    ],
  },
  { name: 'getActiveEquity',       type: 'function', stateMutability: 'view', inputs: [{ name: 'user', type: 'address' }], outputs: [{ type: 'uint256' }] },
  { name: 'getCurrentPassiveRate', type: 'function', stateMutability: 'view', inputs: [{ name: 'user', type: 'address' }], outputs: [{ name: 'rateBps', type: 'uint256' }] },
  { name: 'getMinimumUpgrade',     type: 'function', stateMutability: 'view', inputs: [{ name: 'user', type: 'address' }], outputs: [{ type: 'uint256' }] },
  { name: 'lastSubscription',      type: 'function', stateMutability: 'view', inputs: [{ name: '',     type: 'address' }], outputs: [{ type: 'uint256' }] },
  { name: 'minimumUpgrade',        type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'liquidityContract',     type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { name: 'liquiditySlippageBps',  type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  {
    name: 'getFundingConfig', type: 'function', stateMutability: 'view', inputs: [],
    outputs: [
      { name: 'leverageAddr',  type: 'address' },
      { name: 'leveragePct',   type: 'uint256' },
      { name: 'liquidityAddr', type: 'address' },
      { name: 'liquidityPct',  type: 'uint256' },
      { name: 'slippageBps',   type: 'uint24'  },
    ],
  },

  // ── Contract stats ────────────────────────────────────────────────────────
  {
    name: 'getContractStats', type: 'function', stateMutability: 'view', inputs: [],
    outputs: [
      { name: 'totalMembers',         type: 'uint256' },
      { name: 'totalSubscribed',      type: 'uint256' },
      { name: 'totalNetworkBonus',    type: 'uint256' }, // Module A (Referral) only
      { name: 'totalLeadershipBonus', type: 'uint256' }, // Module C claimed
      { name: 'totalUnilevelBonus',   type: 'uint256' }, // Module B claimed
      { name: 'totalPassiveBonus',    type: 'uint256' }, // Module D claimed
      { name: 'totalWithdrawn',       type: 'uint256' },
    ],
  },
  {
    name: 'getContractFinance', type: 'function', stateMutability: 'view', inputs: [],
    outputs: [
      { name: 'totalForfeited',         type: 'uint256' },
      { name: 'pendingLiabilities',     type: 'uint256' },
      { name: 'revenueDeposited',       type: 'uint256' },
      { name: 'usdtBalance',            type: 'uint256' },
      { name: 'revenue',                type: 'uint256' },
      { name: 'totalDeposits_',         type: 'uint256' },
      { name: 'totalTradeFunding_',     type: 'uint256' },
      { name: 'totalLiquidityFunding_', type: 'uint256' },
    ],
  },
  { name: 'contractRevenue',    type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'availableLiquidity', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'totalDeposits',         type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'totalTradeFunding',     type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'totalLiquidityFunding', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },

  // ── Helpers ───────────────────────────────────────────────────────────────
  { name: 'getUniLevelQualification', type: 'function', stateMutability: 'view', inputs: [{ name: 'user', type: 'address' }], outputs: [{ name: 'qualifiedSlots', type: 'uint256' }] },
  { name: 'getUniLevelThresholds',    type: 'function', stateMutability: 'view', inputs: [{ name: 'equityAmt', type: 'uint256' }], outputs: [{ name: 'thresholds', type: 'uint256[10]' }] },
  { name: 'isLeadershipActive',       type: 'function', stateMutability: 'view', inputs: [{ name: 'user', type: 'address' }], outputs: [{ type: 'bool' }] },
  { name: 'isRegistered',             type: 'function', stateMutability: 'view', inputs: [{ name: 'user', type: 'address' }], outputs: [{ type: 'bool' }] },
  { name: 'hasMinBalance',            type: 'function', stateMutability: 'view', inputs: [{ name: 'user', type: 'address' }], outputs: [{ type: 'bool' }] },

  // ── User write ────────────────────────────────────────────────────────────
  { name: 'register',            type: 'function', stateMutability: 'nonpayable', inputs: [{ name: 'sponsor',    type: 'address' }], outputs: [] },
  // Step 1: Deposit USDT → wallet.balance (pulls from external wallet, splits fundings)
  { name: 'depositUSDT',         type: 'function', stateMutability: 'nonpayable', inputs: [{ name: '_amount',    type: 'uint256' }], outputs: [] },
  // Step 2: Subscribe → deducts from wallet.balance, triggers all bonus modules
  { name: 'subscribe',           type: 'function', stateMutability: 'nonpayable', inputs: [{ name: 'usdtAmount', type: 'uint256' }], outputs: [] },
  { name: 'claimPassiveRewards',    type: 'function', stateMutability: 'nonpayable', inputs: [], outputs: [] },
  { name: 'claimUnilevelRewards',   type: 'function', stateMutability: 'nonpayable', inputs: [], outputs: [] },
  { name: 'claimLeadershipRewards', type: 'function', stateMutability: 'nonpayable', inputs: [], outputs: [] },
  // withdraw now takes an amount — must be within [minAmount, maxAmount] from getWithdrawalLimit()
  { name: 'withdraw',               type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: 'amount', type: 'uint256' }], outputs: [] },
  { name: 'getWithdrawalLimit',     type: 'function', stateMutability: 'view',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [{ name: 'minAmount', type: 'uint256' }, { name: 'maxAmount', type: 'uint256' }] },
  { name: 'applyDemotion',       type: 'function', stateMutability: 'nonpayable', inputs: [{ name: 'user', type: 'address' }], outputs: [] },

  // ── Admin write (onlyOwner) ───────────────────────────────────────────────
  { name: 'depositRevenue',       type: 'function', stateMutability: 'nonpayable', inputs: [{ name: 'amount', type: 'uint256' }], outputs: [] },
  { name: 'adminProcessSale',     type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: 'buyer', type: 'address' }, { name: 'usdtAmount', type: 'uint256' }], outputs: [] },
  { name: 'adminDepositForBuyer', type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: 'buyer', type: 'address' }, { name: 'amount',    type: 'uint256' }], outputs: [] },

  // Funding config
  { name: 'setLeverageWallet',    type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: 'newAddr', type: 'address' }, { name: 'newPct', type: 'uint256' }], outputs: [] },
  { name: 'setLiquidityContract', type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: 'newAddr', type: 'address' }, { name: 'newPct', type: 'uint256' }], outputs: [] },
  { name: 'setLiquiditySlippage', type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: 'newSlippageBps', type: 'uint24' }], outputs: [] },
  { name: 'setMinimumUpgrade',    type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: 'newMin', type: 'uint256' }], outputs: [] },

  // Per-struct member editors (3 functions — avoids stack-too-deep)
  {
    name: 'adminUpdateWallet', type: 'function', stateMutability: 'nonpayable',
    inputs: [
      { name: 'user',           type: 'address' },
      { name: 'newBalance',     type: 'uint256' },
      { name: 'newCapping',     type: 'uint256' },
      { name: 'newTotalIncome', type: 'uint256' },
    ],
    outputs: [],
  },
  {
    name: 'adminUpdateMemberNetwork', type: 'function', stateMutability: 'nonpayable',
    inputs: [
      { name: 'user',              type: 'address' },
      { name: 'newPersonalVolume', type: 'uint256' },
      { name: 'newGroupVolume',    type: 'uint256' },
      { name: 'newDirectRefVol',   type: 'uint256' },
      { name: 'newRank',           type: 'uint256' },
      { name: 'newCooldownUntil',  type: 'uint256' },
      { name: 'newDirectR1Count',  type: 'uint256' },
      { name: 'newDirectR2Count',  type: 'uint256' },
    ],
    outputs: [],
  },
  {
    name: 'adminUpdatePassive', type: 'function', stateMutability: 'nonpayable',
    inputs: [
      { name: 'user',                  type: 'address' },
      { name: 'newPassiveTotalIncome', type: 'uint256' },
      { name: 'newPassiveCoolDown',    type: 'uint256' },
    ],
    outputs: [],
  },

  { name: 'adminApplyDemotion', type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: 'user', type: 'address' }], outputs: [] },
  { name: 'recoverExcessUsdt',  type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: 'to', type: 'address' }, { name: 'amount', type: 'uint256' }], outputs: [] },
  { name: 'transferOwnership',  type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: 'newOwner', type: 'address' }], outputs: [] },

  // ── Events ────────────────────────────────────────────────────────────────
  { name: 'OwnershipTransferred',   type: 'event', inputs: [{ name: 'previousOwner', type: 'address', indexed: true }, { name: 'newOwner',  type: 'address', indexed: true }] },
  { name: 'MemberRegistered',       type: 'event', inputs: [{ name: 'user',     type: 'address', indexed: true }, { name: 'sponsor',  type: 'address', indexed: true }] },
  // DepositReceived replaces DepositBalance — carries both gross amount and net wallet credit
  { name: 'DepositReceived',        type: 'event', inputs: [{ name: 'from',     type: 'address', indexed: true }, { name: 'amount',    type: 'uint256', indexed: false }, { name: 'walletCredited', type: 'uint256', indexed: false }] },
  // AssetDistributed uses bytes32 (not string) for the fund type — cheaper and log-filterable
  { name: 'AssetDistributed',     type: 'event', inputs: [{ name: 'fundType', type: 'bytes32', indexed: true }, { name: 'to',        type: 'address', indexed: true  }, { name: 'amount',         type: 'uint256', indexed: false }] },
  { name: 'LiquidityAdded',         type: 'event', inputs: [{ name: 'liquidityAddr', type: 'address', indexed: true }, { name: 'amount', type: 'uint256', indexed: false }, { name: 'lpReceived', type: 'uint256', indexed: false }] },
  { name: 'AssetConfigUpdated',   type: 'event', inputs: [{ name: 'label',    type: 'bytes32', indexed: true }, { name: 'newAddr',  type: 'address', indexed: false }, { name: 'newPct',         type: 'uint256', indexed: false }] },
  { name: 'LiquidityContractUpdated',type:'event', inputs: [{ name: 'newContract', type: 'address', indexed: true }] },
  { name: 'LiquiditySlippageUpdated',type:'event', inputs: [{ name: 'newSlippageBps', type: 'uint256', indexed: false }] },
  { name: 'SubscriptionProcessed',  type: 'event', inputs: [{ name: 'buyer',    type: 'address', indexed: true }, { name: 'amount',    type: 'uint256', indexed: false }, { name: 'subNumber',      type: 'uint256', indexed: false }] },
  { name: 'ReferralBonusPaid',      type: 'event', inputs: [{ name: 'receiver', type: 'address', indexed: true }, { name: 'buyer',     type: 'address', indexed: true  }, { name: 'amount',         type: 'uint256', indexed: false }] },
  { name: 'ReferralBonusForfeited', type: 'event', inputs: [{ name: 'sponsor',  type: 'address', indexed: true }, { name: 'buyer',     type: 'address', indexed: true  }, { name: 'amount',         type: 'uint256', indexed: false }] },
  { name: 'UniLevelBonusPaid',      type: 'event', inputs: [{ name: 'receiver', type: 'address', indexed: true }, { name: 'buyer',     type: 'address', indexed: true  }, { name: 'amount',         type: 'uint256', indexed: false }, { name: 'slot',    type: 'uint256', indexed: false }] },
  { name: 'UniLevelSkipped',        type: 'event', inputs: [{ name: 'node',     type: 'address', indexed: true }, { name: 'buyer',     type: 'address', indexed: true  }, { name: 'slot',           type: 'uint256', indexed: false }, { name: 'reason',  type: 'string',  indexed: false }] },
  { name: 'LeadershipBonusPaid',    type: 'event', inputs: [{ name: 'receiver', type: 'address', indexed: true }, { name: 'buyer',     type: 'address', indexed: true  }, { name: 'amount',         type: 'uint256', indexed: false }, { name: 'pct',     type: 'uint256', indexed: false }] },
  { name: 'RankChanged',            type: 'event', inputs: [{ name: 'user',     type: 'address', indexed: true }, { name: 'oldRank',   type: 'uint256', indexed: false }, { name: 'newRank',        type: 'uint256', indexed: false }] },
  { name: 'CooldownReset',          type: 'event', inputs: [{ name: 'user',     type: 'address', indexed: true }, { name: 'newCooldownUntil', type: 'uint256', indexed: false }] },
  { name: 'WalletCapped',           type: 'event', inputs: [{ name: 'user',     type: 'address', indexed: true }, { name: 'attempted', type: 'uint256', indexed: false }, { name: 'paid',           type: 'uint256', indexed: false }] },
  { name: 'PassiveRewardClaimed',   type: 'event', inputs: [{ name: 'user',     type: 'address', indexed: true }, { name: 'reward',    type: 'uint256', indexed: false }, { name: 'rateBps',        type: 'uint256', indexed: false }, { name: 'days_',   type: 'uint256', indexed: false }] },
  { name: 'UnilevelRewardClaimed',    type: 'event', inputs: [{ name: 'user',     type: 'address', indexed: true }, { name: 'reward',    type: 'uint256', indexed: false }] },
  { name: 'LeadershipRewardClaimed',  type: 'event', inputs: [{ name: 'user',     type: 'address', indexed: true }, { name: 'reward',    type: 'uint256', indexed: false }] },
  { name: 'EquityAdded',            type: 'event', inputs: [{ name: 'user',     type: 'address', indexed: true }, { name: 'amount',    type: 'uint256', indexed: false }, { name: 'trancheIndex',   type: 'uint256', indexed: false }] },
  { name: 'Withdrawn',              type: 'event', inputs: [{ name: 'user',     type: 'address', indexed: true }, { name: 'amount',    type: 'uint256', indexed: false }] },
  { name: 'RevenueDeposited',       type: 'event', inputs: [{ name: 'by',       type: 'address', indexed: true }, { name: 'amount',    type: 'uint256', indexed: false }] },
  { name: 'MemberUpdatedByOwner',   type: 'event', inputs: [{ name: 'user',     type: 'address', indexed: true }] },
  { name: 'UsdtRecovered',          type: 'event', inputs: [{ name: 'to',       type: 'address', indexed: true }, { name: 'amount',    type: 'uint256', indexed: false }] },
]

// ─────────────────────────────────────────────────────────────────────────────
//  CNCTOKENLIQ — Token + Swap + Liquidity contract
//  Deployed on BSC — PancakeSwap V3
// ─────────────────────────────────────────────────────────────────────────────

// CNCT token address (hardcoded in CNCTOKENLIQ contract)
export const CNCT_ADDRESS = '0x6c17B1D06B652E69fF24B5579e4007Db602CEBe0'

// CNCTOKENLIQ contract address — BSC Mainnet deployed
export const SWAP_CONTRACT_ADDRESS = '0xFd5D7fbe971fC274a827de591b952E0F19f6BfC9'

export const CNCT_ABI = [
  { name: 'balanceOf', type: 'function', stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }], outputs: [{ type: 'uint256' }] },
  { name: 'allowance', type: 'function', stateMutability: 'view',
    inputs: [{ name: 'owner', type: 'address' }, { name: 'spender', type: 'address' }], outputs: [{ type: 'uint256' }] },
  { name: 'approve', type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: 'spender', type: 'address' }, { name: 'amount', type: 'uint256' }], outputs: [{ type: 'bool' }] },
  { name: 'totalSupply', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
]

export const SWAP_ABI = [
  // ── Price oracle ──────────────────────────────────────────────────────────
  { name: 'convertToken', type: 'function', stateMutability: 'view',
    inputs: [{ name: 'tokenIn', type: 'address' }, { name: 'amountIn', type: 'uint256' }],
    outputs: [{ name: 'expectedOut', type: 'uint256' }] },
  { name: 'getTwapPriceX96', type: 'function', stateMutability: 'view',
    inputs: [], outputs: [{ name: 'priceX96', type: 'uint256' }] },

  // ── State ─────────────────────────────────────────────────────────────────
  { name: 'TOKENID',  type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'TOKEN0',   type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { name: 'TOKEN1',   type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { name: 'FEE',      type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint24'  }] },
  { name: 'owner',    type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },

  // ── User swap functions ───────────────────────────────────────────────────
  // Buy CNCT with USDT — requires USDT approval first
  { name: 'swapUSDT', type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: 'usdtAmount', type: 'uint256' }, { name: 'maxSlippageBps', type: 'uint24' }],
    outputs: [{ name: 'amountOutActual', type: 'uint256' }] },
  // Sell CNCT for USDT — requires CNCT approval first
  { name: 'swapCNCT', type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: 'cnctAmount', type: 'uint256' }, { name: 'maxSlippageBps', type: 'uint24' }],
    outputs: [{ name: 'amountOutActual', type: 'uint256' }] },
  // Add liquidity — USDT in, LP out (used by rankUp _assetManagement)
  { name: 'addLiquidityUSDT', type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: 'usdtAmount', type: 'uint256' }, { name: 'slippageBps', type: 'uint24' }],
    outputs: [{ name: '', type: 'uint256' }] },

  // ── Owner functions ───────────────────────────────────────────────────────
  { name: 'initializeApproval', type: 'function', stateMutability: 'nonpayable', inputs: [], outputs: [] },
  { name: 'initializePool',     type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: '_poolAddress', type: 'address' }], outputs: [] },
  { name: 'initializePosition', type: 'function', stateMutability: 'nonpayable', inputs: [], outputs: [] },
  { name: 'depositCNCT',        type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: 'amount', type: 'uint256' }], outputs: [] },
  { name: 'depositUSDT',        type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: 'amount', type: 'uint256' }], outputs: [] },
  { name: 'emergencyWithdraw',  type: 'function', stateMutability: 'nonpayable', inputs: [], outputs: [] },
  { name: 'tokenWithdraw',      type: 'function', stateMutability: 'nonpayable', inputs: [], outputs: [] },
  { name: 'collectFees',        type: 'function', stateMutability: 'nonpayable',
    outputs: [{ name: 'amount0', type: 'uint256' }, { name: 'amount1', type: 'uint256' }], inputs: [] },

  // ── Events ────────────────────────────────────────────────────────────────
  { name: 'Swapped', type: 'event', inputs: [
    { name: 'user',           type: 'address', indexed: true  },
    { name: 'token0',         type: 'address', indexed: false },
    { name: 'token1',         type: 'address', indexed: false },
    { name: 'usdtAmount',     type: 'uint256', indexed: false },
    { name: 'amountOutActual',type: 'uint256', indexed: false },
  ]},
  { name: 'LiquidityAdded', type: 'event', inputs: [
    { name: 'tokenId',   type: 'uint256', indexed: true  },
    { name: 'liquidity', type: 'uint128', indexed: false },
    { name: 'amount0Used', type: 'uint256', indexed: false },
    { name: 'amount1Used', type: 'uint256', indexed: false },
  ]},
  { name: 'PositionMinted', type: 'event', inputs: [
    { name: 'tokenId', type: 'uint256', indexed: true },
  ]},
  { name: 'FeesCollected', type: 'event', inputs: [
    { name: 'amount0', type: 'uint256', indexed: false },
    { name: 'amount1', type: 'uint256', indexed: false },
    { name: 'token0',  type: 'address', indexed: false },
    { name: 'token1',  type: 'address', indexed: false },
  ]},
]
