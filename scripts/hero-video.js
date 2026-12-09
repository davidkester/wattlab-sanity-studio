// Vervangt de achtergrondvideo van de hero op de homepage door een nieuwe (kleinere) versie.
// Gebruik: DATASET=production VIDEO=/pad/naar/video.mp4 [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/hero-video.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')
const dataset = process.env.DATASET
if (!dataset) throw new Error('Zet DATASET')
if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('Zet CONFIRM_PRODUCTION=ja')
const VIDEO = process.env.VIDEO
if (!VIDEO || !fs.existsSync(VIDEO)) throw new Error('Zet VIDEO naar een bestaand bestand')
const apply = process.env.APPLY === '1'
const c = getCliClient().withConfig({ dataset, useCdn: false, perspective: 'raw' })
const ID = 'f1afb7d2-d7bb-436b-9193-9ed97bb393a5' // pagina "home"
;(async () => {
  const docs = await c.fetch(`*[_id in $ids]`, { ids: [ID, `drafts.${ID}`] })
  const doc = docs.find((d) => d._id === ID)
  if (!doc) throw new Error('Homepage niet gevonden')
  if (docs.length > 1) throw new Error('Er bestaat een concept van de homepage; publiceer of verwijder dat eerst')
  const hero = doc.sections.find((s) => s._type === 'heroSection')
  if (!hero?.backgroundVideo?.asset?._ref) throw new Error('Geen achtergrondvideo in de hero')
  const old = hero.backgroundVideo.asset._ref
  console.log('Huidige video:', old, '| hero _key:', hero._key, '| backgroundType:', hero.backgroundType)
  console.log('Nieuwe video :', VIDEO, `(${(fs.statSync(VIDEO).size / 1e6).toFixed(1)} MB)`)
  if (!apply) return console.log('Dry-run, niets gewijzigd.')
  fs.mkdirSync('../backups', { recursive: true })
  fs.writeFileSync(`../backups/hero-video-${dataset}-${Date.now()}.json`, JSON.stringify(doc, null, 2))
  const asset = await c.assets.upload('file', fs.createReadStream(VIDEO), { filename: require('path').basename(VIDEO), contentType: 'video/mp4' })
  console.log('Geüpload:', asset._id, asset.url)
  await c.patch(ID).ifRevisionId(doc._rev).set({ [`sections[_key=="${hero._key}"].backgroundVideo.asset`]: { _type: 'reference', _ref: asset._id } }).commit()
  console.log('Klaar. Oude video blijft als bestand in Sanity staan:', old)
})()
