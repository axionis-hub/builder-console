// Use relative URL so requests go through nginx proxy, not localhost
const BASE = '/api/rollups'

async function fetchJSON(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return res.json()
}

export async function fetchNamespaces(network = 'mainnet') {
  return fetchJSON(`${BASE}/namespaces?network=${network}`)
}

export async function fetchHead(network = 'mainnet') {
  return fetchJSON(`${BASE}/head?network=${network}`)
}

export async function fetchTopBlock(network = 'mainnet') {
  return fetchJSON(`${BASE}/blocks/top?network=${network}`)
}

export async function fetchNetworkStats(network = 'mainnet') {
  return fetchJSON(`${BASE}/stats?network=${network}`)
}
