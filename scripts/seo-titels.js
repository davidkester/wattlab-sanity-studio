// Kortere SEO-titels voor de hoofdpagina's (betere sitelinks in Google).
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/seo-titels.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')
const dataset = process.env.DATASET
if (!dataset) throw new Error('Zet DATASET')
if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('Zet CONFIRM_PRODUCTION=ja')
const apply = process.env.APPLY === '1'
const c = getCliClient().withConfig({ dataset, useCdn: false, perspective: 'raw' })
// sleutel = Nederlands adres van de pagina
const TITLES = {
  'westack-accu-binnenvaart': { nl: 'WEstack: accu voor de binnenvaart', en: 'WEstack: battery for inland shipping', de: 'WEstack: Batterie für die Binnenschifffahrt' },
  'solar-flatrack-zonnepanelen-schepen': { nl: 'Solar Flatrack: zonnepanelen voor schepen', en: 'Solar Flatrack: solar panels for ships', de: 'Solar Flatrack: Solarpaneele für Schiffe' },
  'service-elektrotechniek-schepen': { nl: 'Elektrotechnische service voor schepen', en: 'Electrical service for ships', de: 'Elektrotechnischer Service für Schiffe' },
  'over-wattlab': { nl: 'Over ons', en: 'About us', de: 'Über uns' },
}
;(async () => {
  const docs = await c.fetch(`*[_type=="page" && slugs.nl.current in $slugs]`, { slugs: Object.keys(TITLES) })
  const ids = docs.map((d) => d._id)
  if (ids.some((i) => i.startsWith('drafts.'))) throw new Error('Er bestaat een concept; publiceer of verwijder dat eerst')
  if (docs.length !== Object.keys(TITLES).length) throw new Error(`Verwachtte ${Object.keys(TITLES).length} pagina's, vond ${docs.length}`)
  const plan = []
  for (const d of docs) {
    const t = TITLES[d.slugs.nl.current]
    const set = {}
    for (const l of ['nl', 'en', 'de']) if (d.seoTitle?.[l] !== t[l]) set[`seoTitle.${l}`] = t[l]
    for (const [k, v] of Object.entries(set)) console.log(`${d.slugs.nl.current} ${k}\n   was: ${d.seoTitle?.[k.split('.')[1]]}\n   nu:  ${v}`)
    plan.push({ d, set })
  }
  const n = plan.reduce((a, p) => a + Object.keys(p.set).length, 0)
  console.log(`\n${n} velden`)
  if (!apply) return console.log('Dry-run, niets gewijzigd.')
  fs.mkdirSync('../backups', { recursive: true })
  fs.writeFileSync(`../backups/seo-titels-${dataset}-${Date.now()}.json`, JSON.stringify(docs, null, 2))
  for (const { d, set } of plan) if (Object.keys(set).length) await c.patch(d._id).ifRevisionId(d._rev).set(set).commit()
  console.log('Klaar, back-up staat in ../backups.')
})()
