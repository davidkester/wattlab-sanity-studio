// Battery, ritme 2: cijfers wit, app grijs (band), video wit, specs grijs, FAQ wit. Zo staat er nergens wit-op-wit of grijs-op-grijs.
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/battery-ritme2.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')
;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.APPLY === '1' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  const base = '0b89c66e-dd5e-4993-a4b8-3622bfbc01d8'
  const want = { statsBlockSection: 'bg-white', appShowcaseSection: 'bg-panel', videoSection: 'bg-white', specsTableSection: 'bg-panel' }
  const before = {}, tx = c.transaction()
  for (const id of [base, 'drafts.' + base]) {
    const d = await c.getDocument(id); if (!d) { console.log('(geen)', id); continue }
    before[id] = d
    const set = {}
    for (const s of d.sections) if (want[s._type]) set[`sections[_key=="${s._key}"].bgColor`] = want[s._type]
    console.log(id.slice(0, 16), Object.entries(set).map(([k, v]) => v).join(', '))
    tx.patch(c.patch(id).set(set))
  }
  fs.writeFileSync('/Users/jochemlauret/Documents/Coding/Wattlab/backups/battery-voor-ritme2.json', JSON.stringify(before))
  if (process.env.APPLY === '1') { const r = await tx.commit(); console.log('klaar', r.transactionId) } else console.log('droogloop')
})()
