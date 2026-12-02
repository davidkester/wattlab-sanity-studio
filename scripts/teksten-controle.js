// Content-controle: Duitse taalfouten, Engelse/Nederlandse schrijfwijzen, kapotte alt-teksten en specificaties gelijkgetrokken met de tabel.
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/teksten-controle.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')

// ---- Generieke vervangingen op alle gelokaliseerde teksten ----
const GENERIC = {
  de: [
    [/WEstack Batterie/g, 'WEstack-Batterie'], [/Solarmodul/g, 'Solarpaneel'], [/\bCO2\b/g, 'CO₂'],
    [/^Entdecke (.+)$/, 'Entdecken Sie $1'], [/Lehr mehr/g, 'Mehr erfahren'], [/Frachtbetrieb/g, 'Ladebetrieb'],
    [/das SolarHatch/g, 'die SolarHatch'], [/dem SolarHatch/g, 'der SolarHatch'], [/^Die ersten Schritte$/, 'Erste Schritte'],
    [/^Recente Nieuws$/, 'Aktuelle News'],
  ],
  en: [
    [/\bCO2\b/g, 'CO₂'], [/optimizations/g, 'optimisations'], [/minimizes/g, 'minimises'], [/maximizing/g, 'maximising'],
    [/stabilizes/g, 'stabilises'], [/utilization/g, 'utilisation'], [/sea-going/g, 'seagoing'],
  ],
  nl: [[/\bCO2\b/g, 'CO₂'], [/^Leer meer$/, 'Lees meer']],
}
const EN_LABELS = {
  'Solar Capacity': 'Solar capacity', 'Battery Capacity': 'Battery capacity', 'System Integrator': 'System integrator',
  'Propulsion Power': 'Propulsion power', 'Thruster Power': 'Thruster power', 'Generator Power': 'Generator power', 'ESS Power': 'ESS power',
  'Projects Delivered by Wattlab': 'Projects delivered by Wattlab', 'Contact Us': 'Contact us', 'Battery Chemistry': 'Battery chemistry',
  'Custom Analysis (Solution & Proposal)': 'Custom analysis (solution and proposal)', 'Implementation & Ongoing Support': 'Implementation and ongoing support',
  'Electrical Service & Automation for Vessels': 'Electrical service & automation for vessels',
  '109 kWh (48 Vdc Lithium system)': '109 kWh (48 Vdc lithium system)',
}

// ---- Expliciete aanpassingen: pad (s[sectie]...) -> {taal: tekst} ----
const A = (nl, en, de) => ({ nl, en, de })
const SPEC = {
  b: A('De totale batterijcapaciteit is 96, 192, 288, 384 of 480 kWh bij een nominaal uitgangsvermogen van 48 tot 240 kVA. De nominale spanning is 3/N/PE ~ 220/380 of 230/400 Vac en de maximale uitgangsstroom is 73 tot 365 A. De volledige specificaties staan hierboven in de tabel.',
    'Total battery capacity is 96, 192, 288, 384 or 480 kWh with a rated output power of 48 to 240 kVA. Nominal voltage is 3/N/PE ~ 220/380 or 230/400 Vac and the maximum output current is 73 to 365 A. The full specifications are in the table above.',
    'Die gesamte Batteriekapazität beträgt 96, 192, 288, 384 oder 480 kWh bei einer Nenn-Ausgangsleistung von 48 bis 240 kVA. Die Nennspannung ist 3/N/PE ~ 220/380 bzw. 230/400 Vac, der maximale Ausgangsstrom 73 bis 365 A. Die vollständigen technischen Daten finden Sie in der Tabelle.'),
  a: A('WEstack is een gestandaardiseerd accusysteem voor de binnenvaart, ontworpen voor en door de binnenvaart. De totale capaciteit is 96 tot 480 kWh, het nominale uitgangsvermogen 48 tot 240 kVA, en het systeem gebruikt lithium-ijzerfosfaat (LFP).',
    'WEstack is a standardised battery system for inland shipping, designed for and by inland shipping. The total capacity is 96 to 480 kWh, the rated output power 48 to 240 kVA, and the system uses lithium iron phosphate (LFP).',
    'WEstack ist ein standardisiertes Batteriesystem für die Binnenschifffahrt, von und für die Binnenschifffahrt entwickelt. Die Gesamtkapazität beträgt 96 bis 480 kWh, die Nenn-Ausgangsleistung 48 bis 240 kVA, und das System setzt auf Lithium-Eisenphosphat (LFP).'),
}
const GUINNESS_FAQ = A('Wattlab heeft installaties op meer dan 30 schepen wereldwijd. In 2024 werd de MS Helios, een binnenvaartschip van HGK, door Guinness World Records erkend voor de grootste zonnepaneleninstallatie op een binnenvaartschip: 312 zonnepanelen.',
  'Wattlab has installations on more than 30 ships worldwide. In 2024, HGK’s inland vessel MS Helios was recognised by Guinness World Records for the largest solar panel installation on an inland vessel: 312 solar panels.',
  'Wattlab hat Installationen auf mehr als 30 Schiffen weltweit. 2024 wurde die MS Helios, ein Binnenschiff von HGK, von Guinness World Records für die größte Solaranlage auf einem Binnenschiff anerkannt: 312 Solarpaneele.')
const CARDALT = {
  l: A('Een WEstack-batterij wordt met hijsbanden door een luik naar beneden gelaten', 'A WEstack battery is lowered through a hatch with lifting slings', 'Eine WEstack-Batterie wird mit Hebebändern durch eine Luke abgesenkt'),
  k: A('Twee monteurs, van wie één in een Wattlab-jas, werken aan een schakelkast aan boord', 'Two technicians, one in a Wattlab jacket, working on an electrical cabinet on board', 'Zwei Techniker, einer davon in Wattlab-Jacke, arbeiten an einem Schaltschrank an Bord'),
  v: A('Een man toont een onderdeel van het ventilatiesysteem', 'A man showing a component of the ventilation system', 'Ein Mann zeigt ein Bauteil des Lüftungssystems'),
}
const EDITS = {
  '0b89c66e': {
    's[1].cards[0].alt': CARDALT.l, 's[1].cards[1].alt': CARDALT.k, 's[1].cards[2].alt': CARDALT.v,
    's[1].cards[2].title': { nl: 'Ontworpen voor veiligheid' },
    's[2].imageAlt': A('Render van de WEstack-batterij op het dek van een binnenvaartschip bij nacht', 'Render of the WEstack battery on the deck of an inland vessel at night', 'Rendering der WEstack-Batterie auf dem Deck eines Binnenschiffs bei Nacht'),
    's[2].ctaLabel': A('Neem contact op', 'Get in touch', 'Kontakt aufnehmen'),
    's[3].stats[0].label': { de: 'Jahre' }, 's[3].stats[1].label': { en: '% fewer operating hours' },
    's[4].screens[0].alt': A('Twee schermen van de Wattlab-app: energiestromen met generator, WEstack en boordnet, en een verbruiksgrafiek', 'Two screens of the Wattlab app: energy flows between generator, WEstack and on-board load, and a consumption chart', 'Zwei Ansichten der Wattlab-App: Energieflüsse zwischen Generator, WEstack und Bordnetz sowie ein Verbrauchsdiagramm'),
    's[5].posterAlt': A('Uitlegvideo over de WEstack: isometrische illustratie van een binnenvaartschip', 'WEstack explainer video: isometric illustration of an inland vessel', 'Erklärvideo zur WEstack: isometrische Illustration eines Binnenschiffs'),
    's[6].rows[0].label': { nl: 'Totale batterijcapaciteit' },
    's[6].rows[6].value': A('−30 °C tot 55 °C', '−30 °C to 55 °C', '−30 °C bis 55 °C'),
    's[7].categories[0].items[1].answer': SPEC.b,
  },
  '3e940ec5': {
    's[0].subtitle': { de: 'Unser Weg mit Solarenergie' },
    's[1].cards[0].description': { en: 'We are the world’s first company to compensate the hotel load on ships with solar panels.' },
    's[1].cards[1].description': { en: 'We are sustainable at heart. We believe in a cleaner world, one solar panel at a time.' },
    's[1].cards[2].description': { en: 'We are born engineers, and our expertise lies in robust solutions suitable for every ship.' },
    's[4].categories[0].items[2].answer': GUINNESS_FAQ,
    's[4].categories[1].items[0].answer': SPEC.a,
    's[4].categories[2].items[0].question': { en: 'How does a project with Wattlab work?' },
  },
  'bca47004': {
    's[0].title': A('Ontdek de Solar Flatrack', 'Discover the Solar Flatrack', 'Entdecken Sie das Solar Flatrack'),
    's[1].imageAlt': { de: 'Isometrische Illustration eines Schiffes mit Solarpaneelen an Deck' },
    's[2].cards[0].alt': A('Render van een Solar Flatrack: een zonnepaneel op een wit frame', 'Render of a Solar Flatrack: a solar panel on a white frame', 'Rendering eines Solar Flatrack: ein Solarpaneel auf einem weißen Rahmen'),
    's[2].cards[1].alt': A('De MV Vertom Tula op zee met zonnepanelen op het dek', 'The MV Vertom Tula at sea with solar panels on deck', 'Die MV Vertom Tula auf See mit Solarpaneelen an Deck'),
    's[2].cards[2].alt': A('De MV Vertom Tula van voren, onderweg op zee, met zonnepanelen op het dek', 'The MV Vertom Tula from the front, under way at sea, with solar panels on deck', 'Die MV Vertom Tula von vorn auf See, mit Solarpaneelen an Deck'),
    's[2].heading': { de: 'Gebaut für Schiffe, die in Fahrt bleiben' },
    's[3].regulation.items[0].blurb': { de: 'Das Solar Flatrack senkt den Gesamtkraftstoffverbrauch, was zu einem besseren Wert beim Energy Efficiency Existing Ship Index (EEXI) führt.' },
    's[3].regulation.items[1].blurb': { de: 'Weil Schiffe mit geringeren Emissionen fahren, verbessert sich die Bewertung im Carbon Intensity Indicator (CII) im Laufe der Zeit.' },
  },
  'f1afb7d2': {
    's[0].primaryCtaLabel': A('Meer over WEstack', 'More about WEstack', 'Mehr zu WEstack'),
    's[1].ctaLabel': A('Over Wattlab', 'About Wattlab', 'Über Wattlab'),
    's[2].products[0].ctaLabel': A('Bekijk de WEstack', 'View WEstack', 'WEstack ansehen'),
    's[2].products[1].ctaLabel': A('Bekijk de Solar Flatrack', 'View the Solar Flatrack', 'Solar Flatrack ansehen'),
  },
}

const toPath = (p) => 'sections' + p.slice(1)
function walk(o, path, out) {
  if (Array.isArray(o)) o.forEach((v, i) => walk(v, `${path}[${i}]`, out))
  else if (o && typeof o === 'object') {
    if (o._type === 'localizedString' || o._type === 'localizedText') { out.push([path, o]); return }
    for (const [k, v] of Object.entries(o)) if (!k.startsWith('_')) walk(v, path ? `${path}.${k}` : k, out)
  }
}
function genericFix(lang, v) {
  let s = v
  for (const [re, to] of GENERIC[lang] || []) s = s.replace(re, to)
  if (lang === 'en') s = EN_LABELS[s] ?? s
  if (/VDE- AR-E|VDEV0124|-30°C|\b30°C/.test(s)) s = s.replace(/VDE- AR-E/g, 'VDE-AR-E').replace(/DIN VDEV0124-100/g, 'DIN VDE V 0124-100').replace(/-30°C/g, '−30 °C').replace(/55°C/g, '55 °C')
  // Guinness (Over ons, lopende tekst)
  if (lang === 'nl') s = s.replace(/In 2024 kwam het 135 meter lange droge-ladingschip MS Helios van binnenvaartexploitant HGK in het Guinness Book of Records met de grootste zonnepaneleninstallatie op een binnenvaartschip: 312 zonnepanelen\./, 'In 2024 werd het 135 meter lange droge-ladingschip MS Helios van binnenvaartexploitant HGK door Guinness World Records erkend voor de grootste zonnepaneleninstallatie op een binnenvaartschip: 312 zonnepanelen.').replace(/'zonne-energie voor de scheepvaart'/, '‘zonne-energie voor de scheepvaart’')
  if (lang === 'en') s = s.replace(/Note that in 2024, inland shipping operator HGK’s 135-metre dry cargo vessel MS Helios made The Guinness Book of Records for having the world’s largest solar panel installation on an inland shipping vessel: 312 solar panels\./, 'In 2024, inland shipping operator HGK’s 135-metre dry cargo vessel MS Helios was recognised by Guinness World Records for the world’s largest solar panel installation on an inland vessel: 312 solar panels.')
  if (lang === 'de') s = s.replace(/Im Jahr 2024 kam das 135 Meter lange Trockenfrachtschiff MS Helios des Binnenschifffahrtsbetreibers HGK ins Guinness-Buch der Rekorde: mit der weltweit größten Solaranlage auf einem Binnenschiff, bestehend aus 312 Solarpaneelen\./, 'Im Jahr 2024 wurde das 135 Meter lange Trockenfrachtschiff MS Helios des Binnenschifffahrtsbetreibers HGK von Guinness World Records für die weltweit größte Solaranlage auf einem Binnenschiff anerkannt: 312 Solarpaneele.')
  return s
}

;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  const pages = await c.fetch(`*[_type=="page"]`)
  fs.writeFileSync(`/Users/jochemlauret/Documents/Coding/Wattlab/backups/voor-teksten-controle-${dataset}.json`, JSON.stringify(pages))
  const published = pages.filter((p) => !p._id.startsWith('drafts.'))
  for (const base of published) {
    const edits = Object.entries(EDITS).find(([k]) => base._id.startsWith(k))?.[1] || {}
    for (const doc of pages.filter((p) => p._id === base._id || p._id === 'drafts.' + base._id)) {
      const isDraft = doc._id.startsWith('drafts.')
      const set = {}
      const items = []
      walk(doc.sections, '', items)
      const byPath = Object.fromEntries(items.map(([p, o]) => ['sections' + (p.startsWith('[') ? '' : '.') + p, o]))
      for (const [p, o] of items) for (const lang of ['nl', 'en', 'de']) {
        if (typeof o[lang] !== 'string') continue
        const n = genericFix(lang, o[lang])
        if (n !== o[lang]) set[`sections${p.startsWith('[') ? '' : '.'}${p}.${lang}`] = n
      }
      const pubItems = []
      walk(base.sections, '', pubItems)
      const pubBy = Object.fromEntries(pubItems.map(([p, o]) => [p, o]))
      for (const [pretty, langs] of Object.entries(edits)) {
        const key = pretty.slice(1) // [1].cards[0].alt
        const target = items.find(([p]) => p === key.replace(/^\./, ''))
        if (!target) { console.log('  (pad niet gevonden)', doc._id.slice(0, 16), pretty); continue }
        // concept alleen aanpassen als de NL-tekst daar nog gelijk is aan de gepubliceerde
        if (isDraft && pubBy[key]?.nl !== target[1].nl) { console.log('  (concept wijkt af, overgeslagen)', pretty); continue }
        for (const [lang, val] of Object.entries(langs)) if (val != null) set[`sections${key}.${lang}`] = val
      }
      const n = Object.keys(set).length
      console.log(doc._id.slice(0, 18), isDraft ? 'concept' : 'gepubliceerd', n, 'wijzigingen')
      if (process.env.VERBOSE) for (const [k, v] of Object.entries(set)) console.log('   ', k, '=>', String(v).slice(0, 90))
      if (n && process.env.APPLY === '1') await c.patch(doc._id).ifRevisionId(doc._rev).set(set).commit()
    }
  }
  console.log(process.env.APPLY === '1' ? 'klaar' : 'droogloop')
})()
