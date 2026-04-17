import { createConfig, http } from 'wagmi'
import { mainnet, polygon, bsc, hardhat } from 'wagmi/chains'
import { injected, walletConnect, coinbaseWallet } from 'wagmi/connectors'

const projectId = 'YOUR_WALLETCONNECT_PROJECT_ID' // replace with real ID

export const wagmiConfig = createConfig({
  chains: [bsc, polygon, mainnet, hardhat],
  connectors: [
    injected(),
    walletConnect({ projectId }),
    coinbaseWallet({ appName: 'rankUp' }),
  ],
  transports: {
    [bsc.id]:      http(),
    [polygon.id]:  http(),
    [mainnet.id]:  http(),
    [hardhat.id]:  http('http://localhost:8545'),
  },
})
