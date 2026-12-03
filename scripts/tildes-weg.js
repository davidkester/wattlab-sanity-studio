// Haalt de ~markering~ uit koppen weg (blauwe woorden bestaan niet meer). Alleen in kopvelden; andere teksten blijven ongemoeid.
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/tildes-weg.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')

const dataset = process.env.DATASET
if (!dataset) throw new Error('Zet DATASET')
if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('Zet CONFIRM_PRODUCTION=ja')
const apply = process.env.APPLY === '1'
const c = getCliClient().withConfig({ dataset, useCdn: false, perspective: 'raw' })
if (c.config().dataset !== dataset) throw new Error('Verkeerde dataset')

const KEYS = new Set(['title', 'heading', 'lineOne', 'lineTwo', 'headline'])
const PAIR = /~([^~]+)~/g

function walk(node, path, key, heads, others) {
  if (Array.isArray(node)) return node.forEach((v, i) => walk(v, `${path}[${i}]`, key, heads, others))
  if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith('_')) continue
      const eff = ['nl', 'en', 'de'].includes(k) ? key : k
      walk(v, path ? `${path}.${k}` : k, eff, heads, others)
    }
    return
  }
  if (typeof node === 'string' && node.includes('~')) {
    if ((KEYS.has(key) || /regulation\.label/.test(path)) && PAIR.test(node)) { PAIR.lastIndex = 0; heads.push({ path, from: node, to: node.replace(PAIR, '$1').replace(/(?<!\.)\.\s*$/, '') }) }
    else others.push({ path, from: node })
  }
}

;(async () => {
  const docs = await c.fetch(`*[!(_type match "system.*") && !(_type match "sanity.*") && !(_type match "translation.*")]`)
  const plan = []
  const rest = []
  for (const d of docs) {
    const heads = [], others = []
    walk(d, '', '', heads, others)
    if (heads.length) plan.push({ doc: d, hits: heads })
    others.forEach((o) => rest.push({ id: d._id, ...o }))
  }
  let n = 0
  for (const p of plan) {
    console.log(`\n${p.doc._id} (${p.doc._type})`)
    for (const h of p.hits) { n++; console.log(`  ${h.path}: ${JSON.stringify(h.from)} → ${JSON.stringify(h.to)}`) }
  }
  console.log(`\n${n} kopvelden in ${plan.length} documenten. ${apply ? 'TOEPASSEN' : 'Dry-run, niets gewijzigd.'}`)
  console.log(`Overige velden met een ~ (blijven staan): ${rest.length}`)
  rest.slice(0, 8).forEach((r) => console.log(`  ${r.id} ${r.path}: ${JSON.stringify(r.from).slice(0, 80)}`))
  if (!apply) return

  const dir = '/Users/jochemlauret/Documents/Coding/Wattlab/backups'
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(`${dir}/tildes-weg-${Date.now()}.json`, JSON.stringify(plan.map((p) => p.doc), null, 2))
  for (const p of plan) {
    const set = {}
    for (const h of p.hits) set[h.path] = h.to
    await c.patch(p.doc._id).ifRevisionId(p.doc._rev).set(set).commit()
  }
  console.log('Klaar.')
})()
