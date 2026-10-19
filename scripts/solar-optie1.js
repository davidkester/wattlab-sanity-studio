// Solar: Regelgeving wordt een strook onder de cijfers (statsBlock.regulation), "Wat volgt" gaat op grijs.
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/solar-optie1.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')
;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.APPLY === '1' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  const base = 'bca47004-1c56-4bab-b221-362aebc58390'
  const before = {}, tx = c.transaction()
  for (const id of [base, 'drafts.' + base]) {
    const d = await c.getDocument(id); if (!d) { console.log('(geen)', id); continue }
    before[id] = d
    const reg = d.sections.find((s) => s._type === 'regulationImpactBlockSection')
    const stats = d.sections.find((s) => s._type === 'statsBlockSection')
    const steps = d.sections.find((s) => s._type === 'stepsTimelineSection')
    if (!reg || !stats || !steps) { console.log('secties ontbreken in', id); continue }
    const p = c.patch(id)
    p.set({
      [`sections[_key=="${stats._key}"].regulation`]: { label: reg.heading, items: reg.items.map((i) => ({ ...i, _type: 'item' })) },
      [`sections[_key=="${steps._key}"].bgColor`]: 'bg-panel',
    })
    p.unset([`sections[_key=="${reg._key}"]`])
    console.log(id.slice(0, 16), 'regelgeving ->', JSON.stringify(reg.heading?.nl), `(${reg.items.length} punten) in cijfers; Wat volgt grijs`)
    tx.patch(p)
  }
  fs.writeFileSync('/Users/jochemlauret/Documents/Coding/Wattlab/backups/solar-voor-optie1.json', JSON.stringify(before))
  if (process.env.APPLY === '1') { const r = await tx.commit(); console.log('klaar', r.transactionId) } else console.log('droogloop')
})()
