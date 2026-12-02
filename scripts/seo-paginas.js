// Zet SEO-titels en -omschrijvingen (nl/en/de) voor Battery, Solar en Newsroom en herstelt de kapotte Duitse Battery-titel.
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/seo-paginas.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')
const L = (nl, en, de) => ({ _type: 'localizedString', nl, en, de })
const T = (nl, en, de) => ({ _type: 'localizedText', nl, en, de })
const PAGES = {
  '0b89c66e-dd5e-4993-a4b8-3622bfbc01d8': {
    title: L('WEstack accu voor de binnenvaart', 'WEstack battery for inland shipping', 'WEstack-Batterie für die Binnenschifffahrt'),
    seoTitle: L('WEstack accu voor de binnenvaart', 'WEstack battery for inland shipping', 'WEstack-Batterie für die Binnenschifffahrt'),
    seoDescription: T(
      'WEstack: de gestandaardiseerde accu voor de binnenvaart. Minder generatoruren, lagere brandstofkosten en minder geluid en uitstoot aan boord.',
      'WEstack: the standardised battery for inland shipping. Fewer generator hours, lower fuel costs and less noise and emissions on board.',
      'WEstack: die standardisierte Batterie für die Binnenschifffahrt. Weniger Generatorstunden, geringere Kraftstoffkosten und weniger Lärm und Emissionen an Bord.'),
  },
  'bca47004-0000-0000-0000-000000000000': {
    seoTitle: L('Solar Flatrack: zonnepanelen op het dek van je schip', 'Solar Flatrack: solar panels for your ship’s deck', 'Solar Flatrack: Solarpaneele für das Schiffsdeck'),
    seoDescription: T(
      'De Solar Flatrack zet ongebruikte dekruimte om in schone energie, zonder impact op de lading. Lager brandstofverbruik, betere CII- en EEXI-score.',
      'The Solar Flatrack turns unused deck space into clean energy without affecting cargo operations. Lower fuel use and CO₂ emissions, better CII and EEXI ratings.',
      'Das Solar Flatrack macht ungenutzte Deckfläche zu sauberer Energie, ohne den Ladebetrieb zu stören. Weniger Verbrauch, bessere CII- und EEXI-Werte.'),
  },
  '5c983f76-0000-0000-0000-000000000000': {
    seoDescription: T(
      'Storingen oplossen, PLC-besturing, meet- en monitoringssystemen en integratie van zonne-energie en accu’s: elektrotechniek aan boord voor eigenaren en werven.',
      'Fault finding, PLC control, measuring and monitoring systems, and solar and battery integration: practical electrical work on board for shipowners and yards.',
      'Störungsbehebung, SPS-Steuerung, Mess- und Monitoringsysteme sowie Solar- und Batterieintegration: praxisnahe Elektrotechnik an Bord für Eigner und Werften.'),
  },
  '84086343-0000-0000-0000-000000000000': {
    seoTitle: L('Nieuws: updates van Wattlab', 'News: updates from Wattlab', 'News: Neuigkeiten von Wattlab'),
    seoDescription: T(
      'Het laatste nieuws van Wattlab: projecten, mijlpalen en ontwikkelingen rond accu’s en zonne-energie voor de scheepvaart.',
      'The latest from Wattlab: projects, milestones and developments in batteries and solar energy for shipping.',
      'Das Neueste von Wattlab: Projekte, Meilensteine und Entwicklungen rund um Batterien und Solarenergie für die Schifffahrt.'),
  },
}
;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  const pages = await c.fetch(`*[_type=="page" && !(_id in path("drafts.**"))]{_id}`)
  fs.writeFileSync(`/Users/jochemlauret/Documents/Coding/Wattlab/backups/voor-seo-paginas-${dataset}.json`, JSON.stringify(await c.fetch(`*[_type=="page"]`)))
  for (const [prefix, set] of Object.entries(PAGES)) {
    const base = pages.find((p) => p._id.startsWith(prefix.slice(0, 8)))
    if (!base) { console.log('(niet gevonden)', prefix); continue }
    for (const id of [base._id, 'drafts.' + base._id]) {
      const d = await c.getDocument(id)
      if (!d) continue
      console.log(id.slice(0, 16), Object.keys(set).join(','))
      if (process.env.APPLY === '1') await c.patch(id).ifRevisionId(d._rev).set(set).commit()
    }
  }
  console.log(process.env.APPLY === '1' ? 'klaar' : 'droogloop')
})()
