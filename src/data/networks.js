export const NETWORKS = {
  mocha: {
    name: 'Mocha Testnet',
    chainId: 'mocha-4',
    rpcEndpoint: 'https://rpc-mocha.pops.one',
    description: 'Primary testnet for validators and developers',
    status: 'active',
    bridgeEndpoint: 'https://rpc-mocha.pops.one:26658',
  },
  arabica: {
    name: 'Arabica Devnet',
    chainId: 'arabica-11',
    rpcEndpoint: 'https://rpc-arabica-11.celenium.io',
    description: 'Development network for rapid iteration',
    status: 'active',
    bridgeEndpoint: 'https://rpc-arabica-11.celenium.io:26658',
  },
  mainnet: {
    name: 'Celestia Mainnet',
    chainId: 'celestia',
    rpcEndpoint: 'https://rpc.celestia.pops.one',
    description: 'Production network — use for live deployments',
    status: 'active',
    bridgeEndpoint: 'https://rpc.celestia.pops.one:26658',
  },
};

export const NETWORK_LIST = Object.entries(NETWORKS).map(([key, value]) => ({
  key,
  ...value,
}));
