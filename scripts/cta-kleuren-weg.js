// Haalt de verouderde knopkleur-velden (primaryCtaColor, secondaryCtaColor, ctaColor) uit alle documenten. De site bepaalt de
// knopstijl zelf. Waar de gevulde knop in het tweede veld stond (Home), wisselen de twee knoppen eerst van plek, zodat de
// volgorde op de site gelijk blijft.
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/cta-kleuren-weg.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')

const dataset = process.env.DATASET
if (!dataset) throw new Error('Zet DATASET')
if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('Zet CONFIRM_PRODUCTION=ja')
const apply = process.env.APPLY === '1'
const c = getCliClient().withConfig({ dataset, useCdn: false, perspective: 'raw' })
if (c.config().dataset !== dataset) throw new Error('Verkeerde dataset')

const SOLID = ['primary', 'secondary']

;(async () => {
  const docs = await c.fetch(`*[_type=="page"]`)
  const plan = []
  for (const d of docs) {
    const set = {}, unset = []
    for (const s of d.sections || []) {
      const at = `sections[_key=="${s._key}"]`
      if (s._type === 'heroSection') {
        const swap = s.primaryCtaLabel && s.secondaryCtaLabel && !SOLID.includes(s.primaryCtaColor) && SOLID.includes(s.secondaryCtaColor)
        if (swap) {
          set[`${at}.primaryCtaLabel`] = s.secondaryCtaLabel; set[`${at}.primaryCtaHref`] = s.secondaryCtaHref
          set[`${at}.secondaryCtaLabel`] = s.primaryCtaLabel; set[`${at}.secondaryCtaHref`] = s.primaryCtaHref
        }
        if ('primaryCtaColor' in s) unset.push(`${at}.primaryCtaColor`)
        if ('secondaryCtaColor' in s) unset.push(`${at}.secondaryCtaColor`)
      }
      for (const p of s.products || []) if ('ctaColor' in p) unset.push(`${at}.products[_key=="${p._key}"].ctaColor`)
    }
    if (Object.keys(set).length || unset.length) plan.push({ d, set, unset })
  }
  plan.forEach((p) => console.log(p.d._id, 'wissel:', Object.keys(p.set).length ? 'ja' : 'nee', '| velden weg:', p.unset.length))
  console.log(apply ? 'TOEPASSEN' : 'Dry-run, niets gewijzigd.')
  if (!apply) return
  const dir = '/Users/jochemlauret/Documents/Coding/Wattlab/backups'
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(`${dir}/cta-kleuren-weg-${Date.now()}.json`, JSON.stringify(plan.map((p) => p.d), null, 2))
  for (const p of plan) {
    let t = c.patch(p.d._id).ifRevisionId(p.d._rev)
    if (Object.keys(p.set).length) t = t.set(p.set)
    if (p.unset.length) t = t.unset(p.unset)
    await t.commit()
  }
  console.log('Klaar.')
})()
