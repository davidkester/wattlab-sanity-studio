// Solar: Specs-sectie eraf; Solar en Battery krijgen bij de FAQ een tweede knop naar de volledige lijst op About.
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/solar-specs-faq.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')
;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.APPLY === '1' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  const label = { _type: 'localizedString', nl: 'Meer veelgestelde vragen', en: 'More frequently asked questions', de: 'Weitere häufige Fragen' }
  const before = {}, tx = c.transaction()
  const targets = [['bca47004-1c56-4bab-b221-362aebc58390', true], ['0b89c66e-dd5e-4993-a4b8-3622bfbc01d8', false]]
  for (const [base, dropSpecs] of targets) for (const id of [base, 'drafts.' + base]) {
    const d = await c.getDocument(id); if (!d) { console.log('(geen)', id); continue }
    before[id] = d
    const p = c.patch(id), ops = []
    const faq = (d.sections || []).find((s) => s._type === 'faqSection')
    if (faq) { p.set({ [`sections[_key=="${faq._key}"].secondaryCtaLabel`]: label, [`sections[_key=="${faq._key}"].secondaryCtaHref`]: '/about#faq' }); ops.push('FAQ tweede knop') }
    const specs = (d.sections || []).find((s) => s._type === 'specsTableSection')
    if (dropSpecs && specs) { p.unset([`sections[_key=="${specs._key}"]`]); ops.push('Specs eraf') }
    console.log(id.slice(0, 16), (d.sections || []).map((s) => s._type.replace('Section', '')).join(' > '), '\n  ->', ops.join(', ') || 'niets')
    if (ops.length) tx.patch(p)
  }
  fs.writeFileSync('/Users/jochemlauret/Documents/Coding/Wattlab/backups/solar-battery-voor-specs-faq.json', JSON.stringify(before))
  if (process.env.APPLY === '1') { const r = await tx.commit(); console.log('klaar', r.transactionId) } else console.log('droogloop')
})()
