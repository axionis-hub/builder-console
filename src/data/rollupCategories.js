// Manual categorization by namespace name — maintained by hand,
// since Celenium API does not provide categories/tags in the open schema.
// TODO: fill as new namespaces appear in API responses.
export const NAMESPACE_CATEGORY_MAP = {
  'eclipse':       'Infrastructure',
  'lightlink':     'Infrastructure',
  'hibachi':       'Infrastructure',
  'cli':           'Infrastructure',
  'relay-devx':    'Infrastructure',
  'relay-main':    'Infrastructure',
  'karak':         'Finance',
  'manta':         'Infrastructure',
  'caldera':       'Infrastructure',
  'astria':        'Infrastructure',
  'forma':         'Finance',
  'dymension':     'Infrastructure',
  'hokum':         'Gaming',
  'ancient8':      'Gaming',
  'automata':      'Infrastructure',
  'b3':            'Gaming',
  'hychain':       'Gaming',
  'camp':          'Social',
  'degen':         'Social',
  'pgn':           'Social',
  'orderly':       'Finance',
  'stack':         'Infrastructure',
}

export const CATEGORIES = ['All', 'Infrastructure', 'Finance', 'Gaming', 'Social', 'Other']

export function getCategoryForNamespace(name) {
  if (!name) return 'Other'
  const lower = name.toLowerCase()
  for (const [key, cat] of Object.entries(NAMESPACE_CATEGORY_MAP)) {
    if (lower.includes(key)) return cat
  }
  return 'Other'
}

// Known project metadata for namespaces (enrichment layer)
export const NAMESPACE_PROJECTS = {
  'eclipse':    { fullName: 'Eclipse', website: 'https://eclipse.xyz', twitter: 'https://x.com/EclipseFND', stack: 'SVM' },
  'lightlink':  { fullName: 'LightLink', website: 'https://lightlink.io', twitter: 'https://x.com/lightaboratory', stack: 'OP Stack' },
  'hibachi':    { fullName: 'Hibachi', website: 'https://hibachi.xyz', stack: 'Custom' },
  'karak':      { fullName: 'Karak', website: 'https://karak.network', twitter: 'https://x.com/Karak_Network', stack: 'Custom' },
  'forma':      { fullName: 'Forma', website: 'https://forma.art', twitter: 'https://x.com/AstriaOrg', stack: 'Astria' },
  'manta':      { fullName: 'Manta Network', website: 'https://manta.network', twitter: 'https://x.com/MantaNetwork', stack: 'OP Stack' },
  'caldera':    { fullName: 'Caldera', website: 'https://caldera.xyz', twitter: 'https://x.com/Calderaxyz', stack: 'Rollup Platform' },
  'hokum':      { fullName: 'Hokum', website: 'https://hokum.gg', stack: 'Custom' },
  'ancient8':   { fullName: 'Ancient8', website: 'https://ancient8.gg', twitter: 'https://x.com/Ancient8_gg', stack: 'OP Stack' },
  'b3':         { fullName: 'B3', website: 'https://b3.fun', twitter: 'https://x.com/B3dotfun', stack: 'Custom' },
  'hychain':    { fullName: 'HYCHAIN', website: 'https://hychain.com', twitter: 'https://x.com/HYABORATORY', stack: 'Custom' },
  'dymension':  { fullName: 'Dymension', website: 'https://dymension.xyz', twitter: 'https://x.com/daboratory', stack: 'RollApp' },
  'astria':     { fullName: 'Astria', website: 'https://astria.org', twitter: 'https://x.com/AstriaOrg', stack: 'Shared Sequencer' },
  'orderly':    { fullName: 'Orderly Network', website: 'https://orderly.network', twitter: 'https://x.com/OrderlyNetwork', stack: 'OP Stack' },
  'camp':       { fullName: 'Camp Network', website: 'https://campnetwork.xyz', stack: 'Custom' },
}
