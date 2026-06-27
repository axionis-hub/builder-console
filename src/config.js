export const DEMO_MODE = false;
export const API_URL = import.meta.env.VITE_API_URL || '';

export const CELENIUM_API = {
  mocha: 'https://api-mocha.celenium.io/v1',
  arabica: 'https://api-arabica.celenium.io/v1',
  mainnet: 'https://api-mainnet.celenium.io/v1',
};

export const CELENIUM_EXPLORER = {
  mocha: 'https://mocha.celenium.io',
  arabica: 'https://arabica.celenium.io',
  mainnet: 'https://celenium.io',
};

export const NETWORKS = [
  { id: 'mocha', label: 'Mocha Testnet', color: 'text-amber-400', dot: 'bg-amber-400' },
  { id: 'arabica', label: 'Arabica Devnet', color: 'text-emerald-400', dot: 'bg-emerald-400' },
  { id: 'mainnet', label: 'Mainnet', color: 'text-[#00ff88]', dot: 'bg-[#00ff88]' },
];
