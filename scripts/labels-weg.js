// Haalt de bovenlabels ("chips") weg uit alle secties in de pagina's: het ontwerp kent ze niet meer.
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/labels-weg.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')
const TYPES = new Set(['cardsSection', 'appShowcaseSection', 'regulationImpactBlockSection', 'resultsBlockSection', 'videoHeroSection', 'splitHeroSection'])
;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.APPLY === '1' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  const pages = await c.fetch(`*[_type=="page"]`)
  const before = {}, tx = c.transaction(); let n = 0
  for (const d of pages) {
    const paths = (d.sections || []).filter((s) => TYPES.has(s._type) && s.label !== undefined).map((s) => `sections[_key=="${s._key}"].label`)
    if (!paths.length) continue
    before[d._id] = d; n += paths.length
    console.log(d._id.slice(0, 16), (d.slugs?.nl?.current || d.slug?.current || ''), paths.length, 'label(s)')
    tx.patch(c.patch(d._id).unset(paths))
  }
  fs.writeFileSync('/Users/jochemlauret/Documents/Coding/Wattlab/backups/voor-labels-weg.json', JSON.stringify(before))
  console.log(n, 'labels')
  if (process.env.APPLY === '1' && n) { const r = await tx.commit(); console.log('klaar', r.transactionId) } else console.log('droogloop')
})()
