// Zet de nieuwe Solar-opzet (scripts/out/solar-nieuwe-secties.json) in het CONCEPT van de Solar-pagina (drafts.bca47004...).
// De gepubliceerde versie blijft ongemoeid; de oude secties worden bewaard in backups/solar-concept-voor-nieuwe-opzet.json.
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/solar-naar-sanity.js --with-user-token
const fs = require('fs')
const crypto = require('crypto')
const { getCliClient } = require('sanity/cli')
const key = () => crypto.randomBytes(6).toString('hex')
const TEXT_KEYS = new Set(['subtitle', 'description', 'blurb', 'value', 'footnote'])
;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.APPLY === '1' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  console.log('Dataset:', dataset)

  const DRAFT = 'drafts.bca47004-1c56-4bab-b221-362aebc58390'
  const draft = await c.getDocument(DRAFT)
  if (!draft) throw new Error('Geen concept van de Solar-pagina gevonden')
  const old = draft.sections || []
  const hero = old.find((s) => s._type === 'heroSection')
  const split = old.find((s) => s._type === 'splitHeroSection')
  const regulation = old.find((s) => s._type === 'regulationImpactBlockSection')
  const steps = old.find((s) => s._type === 'stepsTimelineSection')
  const faq = old.find((s) => s._type === 'faqSection')
  if (!hero || !split || !regulation || !steps || !faq) throw new Error('Verwachte secties ontbreken in het concept')

  // Beeldverwijzingen: hero en paneel uit de bestaande Solar-secties; Vertom Tula en Helios uit de Projects-pagina.
  const projects = await c.getDocument('bb6b5971-0046-4784-b71a-806028b62c7f')
  const findProj = (needle) => (projects.sections || []).find((s) => s._type === 'splitHeroSection' && JSON.stringify(s.heading).toLowerCase().includes(needle))?.sharedImage?._ref
  const sharedRef = { __hero: hero.backgroundShared?._ref, __panel: split.sharedImage?._ref, __tula: findProj('tula'), __helios: findProj('helios') }
  console.log('beeldverwijzingen:', sharedRef)
  for (const [k, v] of Object.entries(sharedRef)) if (!v) throw new Error('Beeld ontbreekt: ' + k)
  const assetOf = {}
  for (const [k, id] of Object.entries(sharedRef)) {
    const d = await c.getDocument(id)
    assetOf[k] = d?.image?.asset?._ref
    if (!assetOf[k]) throw new Error('Geen afbeelding in sharedImage voor ' + k)
  }
  const ref = (id) => ({ _type: 'reference', _ref: id })

  // Brontekst: localizedString/-Text goed zetten en sleutels toevoegen
  const fix = (v, k) => {
    if (Array.isArray(v)) return v.map((x) => fix(x, k))
    if (v && typeof v === 'object') {
      if (v._type === 'localizedString' || v._type === 'localizedText') return { ...v, _type: TEXT_KEYS.has(k) ? 'localizedText' : 'localizedString' }
      return Object.fromEntries(Object.entries(v).map(([kk, x]) => [kk, fix(x, kk)]))
    }
    return v
  }
  const src = fix(JSON.parse(fs.readFileSync('scripts/out/solar-nieuwe-secties.json', 'utf8')))
  const by = (t) => src.find((s) => s._type === t)

  const heroNew = { ...hero, ...by('heroSection'), _key: hero._key, backgroundType: 'image', backgroundShared: hero.backgroundShared }
  delete heroNew.backgroundUrl; delete heroNew.backgroundAlt
  const stmt = { ...by('statementSection'), _key: key() }
  const feat = by('featureCardsSection')
  feat._key = key()
  feat.cards = feat.cards.map((cd) => {
    const { imageUrl, ...rest } = cd
    return { ...rest, _key: key(), _type: 'card', image: { _type: 'image', asset: ref(assetOf[imageUrl]) } }
  })
  const stats = by('statsBlockSection'); stats._key = key()
  stats.stats = stats.stats.map((s) => ({ ...s, _key: key(), _type: 'stat' }))
  const prod = by('productsSection'); prod._key = key()
  prod.products = prod.products.map((p) => {
    const { imageUrl, imageAlt, ...rest } = p
    return { ...rest, _key: key(), _type: 'product', sharedImage: ref(sharedRef[imageUrl]) }
  })
  const mount = by('splitHeroSection'); mount._key = key()
  const { imageUrl: mi, imageAlt: _ma, ...mountRest } = mount
  const mountNew = { ...mountRest, sharedImage: ref(sharedRef[mi]) }
  const specs = by('specsTableSection'); specs._key = key()
  const toL = (v) => (typeof v === 'string' ? { _type: 'localizedText', nl: v, en: v, de: v } : v)
  specs.rows = specs.rows.map((r) => ({ _key: key(), _type: 'row', label: r.label, value: toL(r.value) }))

  const sections = [heroNew, stmt, feat, stats, prod, mountNew, regulation, steps, specs, faq]
  const replaced = old.filter((s) => ![hero, regulation, steps, faq].includes(s)).map((s) => s._type + ' ' + JSON.stringify(s.heading?.nl || s.heading || ''))
  console.log('nieuwe volgorde:', sections.map((s) => s._type).join(' > '))
  console.log('vervangen oude secties:', replaced)

  fs.writeFileSync('/Users/jochemlauret/Documents/Coding/Wattlab/backups/solar-concept-voor-nieuwe-opzet.json', JSON.stringify(draft))
  if (process.env.APPLY === '1') {
    const r = await c.patch(DRAFT).set({ sections }).commit()
    console.log('klaar', r._rev)
  } else console.log('droogloop')
})()
