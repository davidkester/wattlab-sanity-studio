// Zet de tweede sectie van de Solar-pagina op de variant Illustratie met de schip-tekening (SVG).
// Gebruik: SVG=/pad/naar/schip.svg DATASET=production APPLY=1 CONFIRM_PRODUCTION=ja npx sanity exec scripts/solar-illustratie.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')
;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  console.log('Dataset:', dataset)
  const svg = process.env.SVG
  if (!svg || !fs.existsSync(svg)) throw new Error('Zet SVG=/pad/naar/bestand.svg')

  const id = 'bca47004-1c56-4bab-b221-362aebc58390', key = 'd3e9ea7b9a57'
  const docs = []
  for (const docId of [id, `drafts.${id}`]) {
    const d = await c.getDocument(docId)
    if (!d) { console.log('(geen)', docId); continue }
    const s = d.sections.find((x) => x._key === key)
    if (!s || s._type !== 'statementSection') throw new Error('Statement niet gevonden in ' + docId)
    fs.writeFileSync(`/Users/jochemlauret/Documents/Coding/Wattlab/backups/voor-solar-illustratie-${dataset}-${docId}.json`, JSON.stringify(d))
    docs.push(d)
    console.log(docId, 'variant nu:', s.variant, '| afbeelding:', s.image?.asset?._ref || '-')
  }
  if (process.env.APPLY !== '1') return console.log('droogloop')
  const asset = await c.assets.upload('image', fs.createReadStream(svg), { filename: 'schip-solar-flatrack.svg', contentType: 'image/svg+xml' })
  console.log('asset:', asset._id, asset.url)
  for (const d of docs) {
    const r = await c.patch(d._id).ifRevisionId(d._rev).set({
      [`sections[_key=="${key}"].variant`]: 'illustration',
      [`sections[_key=="${key}"].image`]: { _type: 'image', asset: { _type: 'reference', _ref: asset._id } },
      [`sections[_key=="${key}"].imageAlt`]: {
        _type: 'localizedString',
        nl: 'Isometrische illustratie van een schip met zonnepanelen op het dek',
        en: 'Isometric illustration of a ship with solar panels on deck',
        de: 'Isometrische Illustration eines Schiffes mit Solarmodulen an Deck',
      },
    }).commit()
    console.log('klaar', r._id)
  }
})()
