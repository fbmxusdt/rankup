# RankUp DApp

A React 19 + wagmi v2 + Tailwind CSS frontend for the `GroupSalesLeadership` smart contract.

**Theme:** Navy blue (`#020B18` base) and light ocean blue (`#0EA5E9` accent).

---

## Stack

| Package | Version | Purpose |
|---|---|---|
| React | 19 | UI framework |
| wagmi | 2.x | Ethereum hooks |
| viem | 2.x | ABI encoding / address utils |
| @tanstack/react-query | 5.x | Server-state / caching |
| react-router-dom | 6.x | Client-side routing |
| Tailwind CSS | 3.x | Utility styling |
| Vite | 8.x | Dev server / bundler |

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure your contract address
#    Edit src/contract.js → replace CONTRACT_ADDRESS
export const CONTRACT_ADDRESS = '0xYourDeployedContractAddress'

# 3. Add your WalletConnect project ID
#    Edit src/wagmiConfig.js → replace projectId
const projectId = 'YOUR_WALLETCONNECT_PROJECT_ID'
#    Get a free project ID at https://cloud.walletconnect.com

# 4. Run dev server
npm run dev

# 5. Build for production
npm run build
```

---

## Pages

### `/` — Landing
Full explainer page with:
- Hero section with payout summary pills
- Three-module breakdown (Referral, Unilevel, Leadership)
- Income cap visualizer with example bars
- Rank requirement cards
- Unilevel slot threshold grid (slots 2–11)
- Feature highlights
- CTA to launch dashboard

### `/dashboard` — User Dashboard
Five tabs:
| Tab | Content |
|---|---|
| **Overview** | Stats grid, income cap bar, leadership status, unilevel slot grid, quick withdraw |
| **Register** | Sponsor address input → `register(address)` |
| **Subscribe** | USDT amount input → `processSale(buyer, amount)` with bonus preview |
| **Genealogy** | View your node, sponsor, and lookup any address |
| **Withdraw** | Balance display → `withdraw()` |

### `/admin` — Admin Panel
Owner-gated (reads `deployer()` and blocks non-owners). Four tabs:
| Tab | Content |
|---|---|
| **Overview** | Contract info, available functions with risk labels |
| **Process Sale** | Trigger `processSale(buyer, amount)` for any member |
| **Apply Demotion** | Trigger `applyDemotion(user)` for any address |
| **Member Lookup** | Full struct + cap + unilevel slots + leadership status for any address |

---

## Contract Integration

The ABI in `src/contract.js` maps to all public functions and events:

**Read functions:**
- `deployer()` → `address`
- `getMemberInfo(user)` → `Member` struct
- `getCapStatus(user)` → `(cap, earned, remaining)`
- `getUniLevelQualification(user)` → `qualifiedSlots`
- `getUniLevelThresholds(equity)` → `uint256[10]`
- `isLeadershipActive(user)` → `bool`

**Write functions:**
- `register(sponsor)`
- `processSale(buyer, usdtAmount)`
- `withdraw()`
- `applyDemotion(user)`

---

## Customisation

### Change chains
Edit `src/wagmiConfig.js` — add/remove from `chains` array and `transports`.

### Change contract address per chain
You can extend `contract.js` to export a map:
```js
export const CONTRACT_ADDRESSES = {
  56:  '0x...', // BSC
  137: '0x...', // Polygon
}
```
Then read `useChainId()` in components to select the right address.

### Adjust USDT decimals
If your token uses 18 decimals instead of 6, update `fmt()` in `src/utils.js`:
```js
export const fmt = (raw, dec = 18, digits = 2) => { ... }
```
And the `processSale` raw conversion in Dashboard/Admin (currently `* 1_000_000`).

---

## Project Structure

```
dapp/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx          # Root providers (wagmi, react-query, router)
    ├── App.jsx           # Route definitions
    ├── contract.js       # ABI + CONTRACT_ADDRESS
    ├── wagmiConfig.js    # Chain + connector config
    ├── utils.js          # fmt, shortAddr, rankLabel, countdown, capPct
    ├── index.css         # Tailwind + global styles + glass/glow utilities
    ├── components/
    │   ├── Navbar.jsx    # Fixed top nav + wallet connect
    │   └── UI.jsx        # StatCard, CapBar, RankBadge, TxButton, Input, Alert
    └── pages/
        ├── Landing.jsx   # Marketing / explainer page
        ├── Dashboard.jsx # User-facing 5-tab dashboard
        └── Admin.jsx     # Owner-only admin panel
```
