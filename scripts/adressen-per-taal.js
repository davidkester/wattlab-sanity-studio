// Geeft de pagina's een beschrijvend adres per taal (en zet de zoekmachine-titel/omschrijving van Over ons in Sanity).
// Gebruik: DATASET=production APPLY=1 CONFIRM_PRODUCTION=ja npx sanity exec scripts/adressen-per-taal.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')

const SLUGS = {
  '0b89c66e-dd5e-4993-a4b8-3622bfbc01d8': { nl: 'westack-accu-binnenvaart', en: 'westack-battery-inland-shipping', de: 'westack-batterie-binnenschifffahrt' }, // Battery
  'bca47004-1c56-4bab-b221-362aebc58390': { nl: 'solar-flatrack-zonnepanelen-schepen', en: 'solar-flatrack-ship-solar-panels', de: 'solar-flatrack-solarmodule-schiffe' }, // Solar
  '5c983f76-45f8-4ed7-8105-520fac3ddd4f': { nl: 'service-elektrotechniek-schepen', en: 'marine-electrical-service', de: 'elektrotechnik-service-schiffe' }, // Service
  'bb6b5971-0046-4784-b71a-806028b62c7f': { nl: 'projecten', en: 'projects', de: 'projekte' }, // Projecten
  '3e940ec5-b0cb-4da5-beb3-1cbf1ebbd03f': { nl: 'over-wattlab', en: 'about-wattlab', de: 'ueber-wattlab' }, // Over ons
}
const ABOUT = '3e940ec5-b0cb-4da5-beb3-1cbf1ebbd03f'
const ABOUT_SEO = {
  title: {
    nl: 'Over Wattlab — Zonne-energie voor de maritieme sector',
    en: 'About Wattlab — Solar Energy for Maritime Industry',
    de: 'Über Wattlab — Solarenergie für die maritime Industrie',
  },
  description: {
    nl: 'Wattlab is een Rotterdams bedrijf dat modulaire accu- en zonne-energiesystemen ontwikkelt voor de binnenvaart en de shortsea-sector.',
    en: 'Wattlab is a Rotterdam-based company developing modular battery and solar energy systems for inland and short-sea shipping.',
    de: 'Wattlab ist ein Rotterdamer Unternehmen, das modulare Batterie- und Solarenergiesysteme für die Binnenschifffahrt entwickelt.',
  },
}

;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  console.log('Dataset:', dataset)

  // Adressen mogen niet dubbel voorkomen binnen een taal
  for (const lang of ['nl', 'en', 'de']) {
    const vals = Object.values(SLUGS).map((s) => s[lang])
    if (new Set(vals).size !== vals.length) throw new Error('Dubbel adres in ' + lang)
  }
  const others = await c.fetch(`*[_type=="page" && !(_id in $ids) && !(_id in path("drafts.**"))]{_id,"nl":slugs.nl.current,"en":slugs.en.current,"de":slugs.de.current}`, { ids: Object.keys(SLUGS) })
  for (const o of others) for (const lang of ['nl', 'en', 'de']) for (const s of Object.values(SLUGS)) if (o[lang] && o[lang] === s[lang]) throw new Error(`Adres ${s[lang]} (${lang}) bestaat al op ${o._id}`)

  for (const [baseId, slugs] of Object.entries(SLUGS)) {
    for (const id of [baseId, `drafts.${baseId}`]) {
      const d = await c.getDocument(id)
      if (!d) { if (!id.startsWith('drafts.')) console.log('(geen)', id); continue }
      fs.writeFileSync(`/Users/jochemlauret/Documents/Coding/Wattlab/backups/voor-adressen-${dataset}-${id}.json`, JSON.stringify(d))
      const set = {}
      for (const lang of ['nl', 'en', 'de']) set[`slugs.${lang}`] = { _type: 'slug', current: slugs[lang] }
      if (baseId === ABOUT) {
        for (const [field, vals] of Object.entries(ABOUT_SEO)) {
          const key = field === 'title' ? 'seoTitle' : 'seoDescription'
          for (const lang of ['nl', 'en', 'de']) if (!d[key]?.[lang]) set[`${key}.${lang}`] = vals[lang]
          if (!d[key]) set[key + '._type'] = field === 'title' ? 'localizedString' : 'localizedText'
        }
      }
      console.log(id.slice(0, 18), (d.slugs && d.slugs.nl && d.slugs.nl.current) || '-', '->', slugs.nl, '|', slugs.en, '|', slugs.de, baseId === ABOUT ? '(+seo)' : '')
      if (process.env.APPLY === '1') {
        // _type van een nieuw object eerst zetten
        const typeKeys = Object.keys(set).filter((k) => k.endsWith('._type'))
        let p = c.patch(id).ifRevisionId(d._rev)
        if (typeKeys.length) { const k = typeKeys[0].replace('._type', ''); p = p.setIfMissing({ [k]: { _type: set[typeKeys[0]] } }); delete set[typeKeys[0]] }
        const r = await p.set(set).commit(); console.log('  klaar', r._id)
      }
    }
  }
  if (process.env.APPLY !== '1') console.log('droogloop')
})()
