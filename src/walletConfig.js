import { createAppKit } from '@reown/appkit/react';
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi';
import { bsc, polygon } from '@reown/appkit/networks';

const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'demo-project-id';

const metadata = {
  name: 'Wallet 7702 Console',
  description: 'Connect wallets, view ERC-20 assets, and request EIP-7702 upgrades.',
  url: window.location.origin,
  icons: [`${window.location.origin}/icon.svg`]
};

export const networks = [bsc, polygon];

const wagmiAdapter = new WagmiAdapter({
  networks,
  projectId,
  ssr: false
});

export const config = wagmiAdapter.wagmiConfig;

createAppKit({
  adapters: [wagmiAdapter],
  networks,
  projectId,
  metadata,
  features: {
    analytics: false,
    email: false,
    socials: false
  },
  themeMode: 'light',
  themeVariables: {
    '--w3m-font-family': 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    '--w3m-accent': '#111111',
    '--w3m-border-radius-master': '8px'
  }
});
