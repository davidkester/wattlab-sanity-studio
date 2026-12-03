// BRF Froan-persbericht (en): levering naar Q1 2027 en "next summer" neutraal gemaakt.
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/froan-levertijd.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')
const dataset = process.env.DATASET
if (!dataset) throw new Error('Zet DATASET')
if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('Zet CONFIRM_PRODUCTION=ja')
const apply = process.env.APPLY === '1'
const c = getCliClient().withConfig({ dataset, useCdn: false, perspective: 'raw' })
const ID = '7e8c8481-6afa-41c4-bafb-31b79768603f'
const REPL = [
  ['expected to be delivered in Q2 2026', 'expected to be delivered in Q1 2027'],
  ['will sail to Norway next summer', 'will sail to Norway after delivery'],
]
const fix = (s) => REPL.reduce((t, [a, b]) => t.split(a).join(b), s)
;(async () => {
  const docs = await c.fetch(`*[_id in $ids]`, { ids: [ID, `drafts.${ID}`] })
  if (!docs.length) throw new Error('Document niet gevonden')
  if (apply) { fs.mkdirSync('../backups', { recursive: true }); fs.writeFileSync(`../backups/froan-levertijd-${Date.now()}.json`, JSON.stringify(docs, null, 2)) }
  for (const d of docs) {
    const set = {}
    if (d.intro && fix(d.intro) !== d.intro) set.intro = fix(d.intro)
    ;(d.body || []).forEach((b, bi) => (b.children || []).forEach((ch, ci) => {
      if (ch.text && fix(ch.text) !== ch.text) set[`body[_key=="${b._key}"].children[_key=="${ch._key}"].text`] = fix(ch.text)
    }))
    console.log(d._id, Object.keys(set).length, 'wijzigingen')
    Object.values(set).forEach((v) => console.log('  →', String(v).slice(0, 140)))
    if (apply && Object.keys(set).length) await c.patch(d._id).ifRevisionId(d._rev).set(set).commit()
  }
  console.log(apply ? 'Klaar.' : 'Dry-run, niets gewijzigd.')
})()
