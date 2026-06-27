import { NETWORKS } from '../data/networks.js';

/**
 * Extracts the hostname from a full URL (strips protocol and port).
 */
function extractHost(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

/**
 * Returns the current date as a formatted string.
 */
function currentDate() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Generates a Celestia light node install script for Ubuntu/Debian.
 */
function ubuntuScript(network) {
  const host = extractHost(network.rpcEndpoint);
  return `#!/bin/bash
# Axionis Builder Console — Celestia Light Node Setup
# Network: ${network.name} (${network.chainId})
# Generated: ${currentDate()}

set -e

echo "Updating system packages..."
sudo apt update && sudo apt install -y \\
  curl tar wget aria2 clang pkg-config libssl-dev \\
  jq build-essential git make ncdu

echo "Installing Go 1.22.4..."
ver="1.22.4"
wget "https://golang.org/dl/go$ver.linux-amd64.tar.gz"
sudo rm -rf /usr/local/go
sudo tar -C /usr/local -xzf "go$ver.linux-amd64.tar.gz"
rm "go$ver.linux-amd64.tar.gz"
echo 'export PATH=$PATH:/usr/local/go/bin:$HOME/go/bin' >> ~/.bashrc
source ~/.bashrc

echo "Installing celestia-node..."
cd $HOME
rm -rf celestia-node
git clone https://github.com/celestiaorg/celestia-node.git
cd celestia-node
git checkout tags/v0.20.4
make build
make install

echo "Initializing light node for ${network.chainId}..."
celestia light init --p2p.network ${network.chainId}

echo "Starting light node..."
celestia light start \\
  --core.ip ${host} \\
  --p2p.network ${network.chainId}
`;
}

/**
 * Generates a Celestia light node install script for macOS.
 */
function macosScript(network) {
  const host = extractHost(network.rpcEndpoint);
  return `#!/bin/bash
# Axionis Builder Console — Celestia Light Node Setup
# Network: ${network.name} (${network.chainId})
# Generated: ${currentDate()}

set -e

# Homebrew must be installed. If not: https://brew.sh
if ! command -v brew &>/dev/null; then
  echo "Homebrew not found. Install it first: https://brew.sh"
  exit 1
fi

echo "Installing dependencies via Homebrew..."
brew install curl wget jq git make openssl pkg-config

echo "Installing Go 1.22.4..."
ver="1.22.4"
ARCH=$(uname -m)
if [ "$ARCH" = "arm64" ]; then
  GO_FILE="go$ver.darwin-arm64.tar.gz"
else
  GO_FILE="go$ver.darwin-amd64.tar.gz"
fi
wget "https://golang.org/dl/$GO_FILE"
sudo rm -rf /usr/local/go
sudo tar -C /usr/local -xzf "$GO_FILE"
rm "$GO_FILE"
echo 'export PATH=$PATH:/usr/local/go/bin:$HOME/go/bin' >> ~/.zshrc
source ~/.zshrc

echo "Installing celestia-node..."
cd $HOME
rm -rf celestia-node
git clone https://github.com/celestiaorg/celestia-node.git
cd celestia-node
git checkout tags/v0.20.4
make build
make install

echo "Initializing light node for ${network.chainId}..."
celestia light init --p2p.network ${network.chainId}

echo "Starting light node..."
celestia light start \\
  --core.ip ${host} \\
  --p2p.network ${network.chainId}
`;
}

/**
 * Generates a Celestia light node install script for Windows (WSL2).
 */
function windowsWslScript(network) {
  const host = extractHost(network.rpcEndpoint);
  return `#!/bin/bash
# Axionis Builder Console — Celestia Light Node Setup (Windows WSL2)
# Network: ${network.name} (${network.chainId})
# Generated: ${currentDate()}
#
# PREREQUISITE: Run this script inside Windows Subsystem for Linux (WSL2).
# To enable WSL2 on Windows 10/11, open PowerShell as Administrator and run:
#   wsl --install
# Then reboot and open the Ubuntu app from the Start menu.

set -e

# Verify we are running inside WSL
if ! grep -qi microsoft /proc/version 2>/dev/null; then
  echo "WARNING: This script is designed for WSL2. Detected non-WSL environment."
  echo "Continuing anyway — adapt as needed for native Linux."
fi

echo "Updating system packages..."
sudo apt update && sudo apt install -y \\
  curl tar wget aria2 clang pkg-config libssl-dev \\
  jq build-essential git make ncdu

echo "Installing Go 1.22.4..."
ver="1.22.4"
wget "https://golang.org/dl/go$ver.linux-amd64.tar.gz"
sudo rm -rf /usr/local/go
sudo tar -C /usr/local -xzf "go$ver.linux-amd64.tar.gz"
rm "go$ver.linux-amd64.tar.gz"
echo 'export PATH=$PATH:/usr/local/go/bin:$HOME/go/bin' >> ~/.bashrc
source ~/.bashrc

echo "Installing celestia-node..."
cd $HOME
rm -rf celestia-node
git clone https://github.com/celestiaorg/celestia-node.git
cd celestia-node
git checkout tags/v0.20.4
make build
make install

echo "Initializing light node for ${network.chainId}..."
celestia light init --p2p.network ${network.chainId}

echo "Starting light node..."
celestia light start \\
  --core.ip ${host} \\
  --p2p.network ${network.chainId}
`;
}

/**
 * Generates a bash install script for a Celestia light node.
 *
 * @param {string} os        - One of: 'ubuntu', 'macos', 'windows'
 * @param {string} networkKey - One of: 'mocha', 'arabica', 'mainnet'
 * @param {string} nodeType  - Currently only 'light' is supported
 * @returns {string} Bash script content
 */
export function generateInstallScript(os, networkKey, nodeType = 'light') {
  const network = NETWORKS[networkKey];
  if (!network) {
    throw new Error(`Unknown network key: ${networkKey}`);
  }

  switch (os) {
    case 'ubuntu':
      return ubuntuScript(network);
    case 'macos':
      return macosScript(network);
    case 'windows':
      return windowsWslScript(network);
    default:
      throw new Error(`Unknown OS: ${os}`);
  }
}

/**
 * Returns a structured list of what each script section does.
 * Used for the step-by-step explanation in StepScript.jsx.
 */
export function getScriptSteps(os) {
  const steps = [
    {
      label: 'System dependencies',
      detail:
        os === 'macos'
          ? 'Installs build toolchain (curl, git, openssl, pkg-config) via Homebrew.'
          : 'Updates apt package index and installs build toolchain: curl, git, clang, openssl, pkg-config, jq.',
    },
    {
      label: 'Go 1.22.4 runtime',
      detail:
        os === 'macos'
          ? 'Downloads Go for darwin-arm64 or darwin-amd64 depending on your chip, extracts to /usr/local/go, and updates your PATH in ~/.zshrc.'
          : 'Downloads Go 1.22.4 linux-amd64 tarball, extracts to /usr/local/go, and appends the binary path to ~/.bashrc.',
    },
    {
      label: 'celestia-node v0.20.4',
      detail:
        'Clones the official celestia-node repository, checks out the v0.20.4 release tag, and compiles + installs the binary via `make build && make install`.',
    },
    {
      label: 'Node initialisation',
      detail:
        '`celestia light init` generates the node identity keypair, config file, and data directory at ~/.celestia-light-{chainId}/. This is a one-time operation.',
    },
    {
      label: 'Light node launch',
      detail:
        '`celestia light start` connects to the selected RPC endpoint as the consensus core, joins the P2P network, and begins Data Availability sampling.',
    },
  ];

  if (os === 'windows') {
    steps.unshift({
      label: 'WSL2 prerequisite check',
      detail:
        'Detects whether the shell is running inside Windows Subsystem for Linux. If not, it warns you and continues — handy if you are running on native Linux later.',
    });
  }

  return steps;
}
