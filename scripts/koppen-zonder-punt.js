// Haalt de punt aan het eind van koppen weg (titel, kop, regel 1 en 2 van statements). Gewone zinnen blijven ongemoeid.
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/koppen-zonder-punt.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')

const dataset = process.env.DATASET
if (!dataset) throw new Error('Zet DATASET')
if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('Zet CONFIRM_PRODUCTION=ja')
const apply = process.env.APPLY === '1'
const c = getCliClient().withConfig({ dataset, useCdn: false, perspective: 'raw' })
if (c.config().dataset !== dataset) throw new Error('Verkeerde dataset')

const KEYS = new Set(['title', 'heading', 'lineOne', 'lineTwo', 'headline'])
const strip = (s) => s.replace(/(?<!\.)\.(~?)\s*$/, '$1')
const isDotted = (s) => typeof s === 'string' && /(?<!\.)\.(~?)\s*$/.test(s)

function walk(node, path, key, out, ops) {
  if (Array.isArray(node)) return node.forEach((v, i) => walk(v, `${path}[${i}]`, key, out, ops))
  if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith('_') && k !== '_key') { continue }
      // Bij gelokaliseerde velden ({nl,en,de}) telt de naam van het veld erboven.
      const eff = ['nl', 'en', 'de'].includes(k) ? key : k
      walk(v, k === '_key' ? path : path ? `${path}.${k}` : k, eff, out, ops)
    }
    return
  }
  if (typeof node === 'string' && KEYS.has(key) && isDotted(node)) {
    out.push({ path, from: node, to: strip(node) })
  }
}

;(async () => {
  const docs = await c.fetch(`*[!(_type match "system.*") && !(_type match "sanity.*") && !(_type match "translation.*")]`)
  const plan = []
  for (const d of docs) {
    const hits = []
    walk(d, '', '', hits, null)
    if (hits.length) plan.push({ doc: d, hits })
  }
  let n = 0
  for (const p of plan) {
    console.log(`\n${p.doc._id} (${p.doc._type})`)
    for (const h of p.hits) { n++; console.log(`  ${h.path}: ${JSON.stringify(h.from)} → ${JSON.stringify(h.to)}`) }
  }
  console.log(`\n${n} velden in ${plan.length} documenten. ${apply ? 'TOEPASSEN' : 'Dry-run, niets gewijzigd.'}`)
  if (!apply) return

  const dir = '/Users/jochemlauret/Documents/Coding/Wattlab/backups'
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(`${dir}/koppen-zonder-punt-${Date.now()}.json`, JSON.stringify(plan.map((p) => p.doc), null, 2))
  for (const p of plan) {
    const set = {}
    for (const h of p.hits) set[h.path.replace(/\[(\d+)\]/g, (m) => m)] = h.to
    // Paden met [index] werken in Sanity-patches; _key-paden zijn hier index-paden omdat we door arrays lopen op volgorde.
    await c.patch(p.doc._id).ifRevisionId(p.doc._rev).set(set).commit()
  }
  console.log('Klaar.')
})()
