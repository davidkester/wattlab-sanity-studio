// Vult SEO-gegevens aan: seoDescription en ontbrekende seoTitle voor alle artikelen, en alt-teksten van afbeeldingen die geen of een
// placeholder-tekst hebben. Bestaande goede teksten blijven staan.
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/seo-aanvullen.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')

const dataset = process.env.DATASET
if (!dataset) throw new Error('Zet DATASET')
if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('Zet CONFIRM_PRODUCTION=ja')
const apply = process.env.APPLY === '1'
const c = getCliClient().withConfig({ dataset, useCdn: false, perspective: 'raw' })
if (c.config().dataset !== dataset) throw new Error('Verkeerde dataset')

// Sleutel = begin van het document-id. d = seoDescription (120 tot 156 tekens), t = seoTitle (max 60), alleen gezet als het veld leeg is.
const POSTS = {
  a2323fff: { d: 'Wattlab stellt WEstack vor: ein standardisiertes Batteriesystem für die Binnenschifffahrt, das sich innerhalb eines Arbeitstages an Bord installieren lässt.' },
  '33e9b46c': { t: 'SolarDeck: ready to expand into seagoing shipping', d: 'After rapid growth in inland shipping, Wattlab takes its SolarDeck to seagoing vessels. Read how the first pilot went and what comes next.' },
  '4c4973d4': { t: 'Wattlab standardises ship batteries: two weeks to one day', d: 'Wattlab has developed a standardised battery system for inland shipping that can be installed in a single day. Here is why that matters for the sector.' },
  '6dd21b50': { t: 'First full-scale Solar Flatrack installed on MV Vertom Tula', d: 'Wattlab delivered its first full-scale Solar Flatrack installation: 44 Solar Flatracks on the Vertom Tula, a 7,280 dwt diesel-electric multipurpose coaster.' },
  '7e8c8481': { t: 'Berge Rederi orders 96 Solar Flatracks for BRF Froan', d: 'Berge Rederi signs with Wattlab to fit 96 Solar Flatracks on the BRF Froan, set to become the world’s largest battery-powered bulk carrier.' },
  '8276a7b8': { t: 'Wattlab and HGK Shipping: first hybrid solar inland vessel', d: 'Wattlab delivered 192 solar panels for HGK Shipping’s Blue Marlin, the world’s first hybrid solar-powered inland shipping vessel. Read the project story.' },
  '87ea78d0': { d: 'Wattlab introduces WEstack: a standardised battery system for inland shipping that can be installed on board within a single working day.' },
  '99328be9': { t: 'SolarDeck: plug-and-play solar power for seagoing ships', d: 'Wattlab introduces SolarDeck, a modular solar system for seagoing ships. It cuts fuel use and CO₂ and helps with FuelEU Maritime and EU ETS costs.' },
  b61d9528: { t: 'Proving solar viability at scale for bulk carriers', d: 'After the Vertom Tula, Wattlab scales its Solar Flatrack towards the international bulk shipping market. Read how solar power works for bulk carriers.' },
  b8cda078: { t: 'Solar Flatrack proves solar power works for bulk carriers', d: 'Wattlab proves solar power works at scale for bulk carriers. Solar Flatracks fit up to Supramax; Panamax and Capesize versions are in development.' },
  caa58604: { t: 'Wattlab wins IBJ Environmental Protection Award', d: 'Wattlab wins the IBJ Environmental Protection Award for the Solar Flatrack, the first modular solar solution built specifically for seagoing cargo vessels.' },
  '245e30c0': { t: 'Scheepsaccu in één dag: Wattlab standaardiseert', d: 'Wattlab ontwikkelde een gestandaardiseerd accusysteem voor de binnenvaart dat in één dag te installeren is. Dit lost een knelpunt op in de sector.' },
  '30d30886': { t: 'Solar Flatrack bewijst zonne-energie voor bulkschepen', d: 'Wattlab bewijst dat zonne-energie op bulkschepen werkt. Solar Flatracks passen tot en met Supramax; versies voor Panamax en Capesize zijn in ontwikkeling.' },
  '3421f75f': { d: 'Wattlab introduceert de WEstack: een gestandaardiseerd accusysteem voor de binnenvaart dat binnen één werkdag aan boord geïnstalleerd kan worden.' },
  a75a06d0: { t: 'SolarDeck: plug-and-play zonne-energie voor de zeevaart', d: 'Wattlab introduceert SolarDeck, een modulair zonnesysteem voor de zeevaart. Het bespaart brandstof en CO₂ en drukt de kosten van FuelEU Maritime en EU ETS.' },
  fcb79cf7: { t: 'Wattlab en HGK: hybride binnenvaartschip op zon', d: 'Wattlab leverde 192 zonnepanelen voor de Blue Marlin van HGK Shipping, het eerste hybride binnenvaartschip ter wereld op zonne-energie.' },
}

// Afbeeldingen: alt/bijschrift in nl, en, de. Alleen waar nu niets of een placeholder staat.
const A = (nl, en, de) => [
  { locale: 'nl', value: { altText: nl, caption: nl } },
  { locale: 'en', value: { altText: en, caption: en } },
  { locale: 'de', value: { altText: de, caption: de } },
]
const IMAGES = {
  '10d3dda1': A('Combinerkast van een zonnesysteem van Wattlab', 'Combiner cabinet of a Wattlab solar system', 'Combiner-Schrank eines Wattlab-Solarsystems'),
  '82148b7a': A('Codesys-besturingssoftware in gebruik op een scherm', 'Codesys control software in use on a screen', 'Codesys-Steuerungssoftware im Einsatz auf einem Bildschirm'),
  a3d0694c: A('Dashboard met inzichten in energieopbrengst en verbruik', 'Dashboard with insights into energy yield and consumption', 'Dashboard mit Einblicken in Energieertrag und Verbrauch'),
  c03eaaff: A('Codesys-visualisatie van een scheepsinstallatie op een scherm', 'Codesys visualisation of a ship installation on a screen', 'Codesys-Visualisierung einer Schiffsanlage auf einem Bildschirm'),
  '4fd64ecb': A('WEstack-accusysteem geïnstalleerd op de MS Ardito', 'WEstack battery system installed on the MS Ardito', 'WEstack-Batteriesystem an Bord der MS Ardito'),
  '7d5e3af7': A('Computerweergave van het WEstack-accusysteem', 'Computer-generated render of the WEstack battery system', 'Computergenerierte Darstellung des WEstack-Batteriesystems'),
  '9672aac6': A('WEstack-accusysteem aan boord van een schip', 'WEstack battery system on board a ship', 'WEstack-Batteriesystem an Bord eines Schiffes'),
  '9abbb923': A('Impressie van het WEstack-accusysteem', 'Impression of the WEstack battery system', 'Darstellung des WEstack-Batteriesystems'),
  f4e04b76: A('Fotorealistische weergave van WEstack op het dek van een schip', 'Photorealistic render of WEstack on a ship’s deck', 'Fotorealistische Darstellung von WEstack an Deck eines Schiffes'),
}

const withKeys = (arr) => arr.map((x, i) => ({ _key: `seo${i}${x.locale}`, _type: 'captionTypeLocalized', ...x, value: { _type: 'captionType', ...x.value } }))

;(async () => {
  const posts = await c.fetch(`*[_type in ["post","press-release"]]{_id,_rev,_type,language,title,seoTitle,seoDescription}`)
  const imgs = await c.fetch(`*[_type=="sharedImage"]{_id,_rev,name,captionType}`)
  const ops = []
  const problems = []

  for (const p of posts) {
    const id = p._id.replace(/^drafts\./, '')
    const spec = POSTS[id.slice(0, 8)]
    if (!spec) { problems.push(`Geen tekst voor ${p._id} (${p.title})`); continue }
    const set = {}
    if (spec.d && !(p.seoDescription && p.seoDescription.length >= 120)) set.seoDescription = spec.d
    if (spec.t && !p.seoTitle) set.seoTitle = spec.t
    if (spec.d && (spec.d.length < 120 || spec.d.length > 156)) problems.push(`Beschrijving ${spec.d.length} tekens: ${id.slice(0, 8)}`)
    if (spec.t && spec.t.length > 60) problems.push(`Titel ${spec.t.length} tekens: ${id.slice(0, 8)} ${spec.t}`)
    if (Object.keys(set).length) ops.push({ doc: p, set, label: `${p.language} ${id.slice(0, 8)}` })
  }
  for (const i of imgs) {
    const key = i._id.replace(/^drafts\./, '').slice(0, 8)
    if (IMAGES[key]) ops.push({ doc: i, set: { captionType: withKeys(IMAGES[key]) }, label: `afbeelding ${key} ${i.name}` })
  }

  ops.forEach((o) => console.log(`${o.doc._id.slice(0, 8)} ${o.label}: ${Object.entries(o.set).map(([k, v]) => `${k}=${typeof v === 'string' ? `(${v.length}) ${v}` : `${v.length} talen`}`).join(' | ')}`))
  console.log(`\n${ops.length} documenten. ${problems.length ? 'PROBLEMEN:\n' + problems.join('\n') : 'Geen problemen.'}\n${apply ? 'TOEPASSEN' : 'Dry-run, niets gewijzigd.'}`)
  if (!apply) return
  if (problems.length) throw new Error('Los de problemen eerst op')

  const dir = '/Users/jochemlauret/Documents/Coding/Wattlab/backups'
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(`${dir}/seo-aanvullen-${Date.now()}.json`, JSON.stringify(ops.map((o) => o.doc), null, 2))
  for (const o of ops) {
    await c.patch(o.doc._id).ifRevisionId(o.doc._rev).set(o.set).commit()
  }
  console.log('Klaar.')
})()
