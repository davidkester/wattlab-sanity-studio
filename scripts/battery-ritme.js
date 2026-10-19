// Battery: Specs op grijze band en de video-sectie op wit, zodat Specs en FAQ niet wit-op-wit staan.
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/battery-ritme.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')
;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.APPLY === '1' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  const base = '0b89c66e-dd5e-4993-a4b8-3622bfbc01d8'
  const before = {}, tx = c.transaction()
  for (const id of [base, 'drafts.' + base]) {
    const d = await c.getDocument(id); if (!d) { console.log('(geen)', id); continue }
    before[id] = d
    console.log(id.slice(0, 16), d.sections.map((s) => s._type.replace('Section', '') + (s.bgColor ? `[${s.bgColor}]` : '')).join(' > '))
    const specs = d.sections.find((s) => s._type === 'specsTableSection')
    const video = d.sections.find((s) => s._type === 'videoSection')
    const set = {}
    if (specs) set[`sections[_key=="${specs._key}"].bgColor`] = 'bg-panel'
    if (video) set[`sections[_key=="${video._key}"].bgColor`] = 'bg-white'
    tx.patch(c.patch(id).set(set))
  }
  fs.writeFileSync('/Users/jochemlauret/Documents/Coding/Wattlab/backups/battery-voor-ritme.json', JSON.stringify(before))
  if (process.env.APPLY === '1') { const r = await tx.commit(); console.log('klaar', r.transactionId) } else console.log('droogloop')
})()
