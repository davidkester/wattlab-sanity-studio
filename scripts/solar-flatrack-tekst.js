// Solar Flatrack-pagina: tekst uit "flatrack-check.docx" (gecontroleerd door een collega) in nl, met en/de ernaast vertaald.
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/solar-flatrack-tekst.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')
const dataset = process.env.DATASET
if (!dataset) throw new Error('Zet DATASET')
if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('Zet CONFIRM_PRODUCTION=ja')
const apply = process.env.APPLY === '1'
const c = getCliClient().withConfig({ dataset, useCdn: false, perspective: 'raw' })
const ID = 'bca47004-1c56-4bab-b221-362aebc58390'

const S = (k, rest) => `sections[_key=="${k}"].${rest}`
const STATEMENT = 'd3e9ea7b9a57', CARDS = 'dc0d1b5301bc', STATS = 'c3d74fe26bf0', PRODUCTS = 'd88fc4d49d4f', STEPS = '186134d4111c', FAQ = '3730269044bc'
const CHANGES = [
  [S(STATEMENT, 'lineOne'), { nl: 'Benut dekruimte dubbel,', en: 'Use deck space twice over,', de: 'Nutzen Sie Ihre Deckfläche doppelt,' }],
  [S(STATEMENT, 'lineTwo'), { nl: 'laat het energie opwekken', en: 'let it generate energy', de: 'lassen Sie sie Energie erzeugen' }],
  [S(CARDS, 'heading'), { nl: 'Gebouwd voor kustvaartschepen', en: 'Built for coasters', de: 'Gebaut für Küstenmotorschiffe' }],
  [S(CARDS, 'cards[_key=="77ae6c2d2624"].description'), {
    nl: 'De Flatrack gebruikt ongebruikte dekruimte, zodat laden en lossen gewoon door kan gaan.',
    en: 'The Flatrack uses unused deck space, so loading and unloading can simply continue.',
    de: 'Das Flatrack nutzt ungenutzte Deckfläche, sodass Laden und Löschen ungestört weitergehen kann.' }],
  [S(CARDS, 'cards[_key=="fbc6a058e032"].title'), { nl: 'Ontwikkeld samen met de sector', en: 'Developed together with the industry', de: 'Gemeinsam mit der Branche entwickelt' }],
  [S(CARDS, 'cards[_key=="fbc6a058e032"].description'), {
    nl: 'Twistlocks aan dek? Dan is er de TL-versie. Zonder bevestigingspunten monteer je de TS-versie makkelijk door moeren op het dek te lassen.',
    en: 'Twistlocks on deck? Then there is the TL version. Without mounting points, you can easily mount the TS version by welding nuts onto the deck.',
    de: 'Twistlocks an Deck? Dann gibt es die TL-Version. Ohne Befestigungspunkte montieren Sie die TS-Version ganz einfach, indem Sie Muttern auf das Deck schweißen.' }],
  [S(STATS, 'description'), { nl: 'Indicatief: hangt af van vaarprofiel', en: 'Indicative: depends on sailing profile', de: 'Richtwerte: abhängig vom Fahrprofil' }],
  [S(STATS, 'stats[_key=="c36d08919b82"].blurb'), { nl: 'Terugverdientijd', en: 'Payback time', de: 'Amortisationszeit' }],
  [S(STATS, 'stats[_key=="d611e3f77090"].blurb'), { nl: 'Totale brandstof en uitstoot', en: 'Total fuel and emissions', de: 'Gesamtkraftstoff und Emissionen' }],
  [S(STATS, 'regulation.items[_key=="d5865c85c992"].blurb'), {
    nl: 'Doordat schepen met lagere emissies varen, verbetert de Carbon Intensity Indicator (CII)-score.',
    en: 'By enabling ships to operate with lower emissions, the Carbon Intensity Indicator (CII) rating improves.',
    de: 'Weil Schiffe mit geringeren Emissionen fahren, verbessert sich die Bewertung im Carbon Intensity Indicator (CII).' }],
  [S(STATS, 'regulation.items[_key=="d339fb6d4122"].blurb'), {
    nl: 'Met zonne-energie zijn schepen minder afhankelijk van fossiele brandstoffen, verlagen ze de broeikasgasintensiteit van hun energiegebruik aan boord en voldoen ze makkelijker aan de FuelEU regelgeving.',
    en: 'By using solar power, ships can reduce their reliance on fossil fuels, lower the greenhouse gas intensity of their onboard energy use, and more easily comply with FuelEU regulation.',
    de: 'Mit Solarenergie sind Schiffe weniger auf fossile Brennstoffe angewiesen, senken die Treibhausgasintensität ihrer Bordenergie und erfüllen die FuelEU-Vorschriften leichter.' }],
  [S(PRODUCTS, 'products[_key=="c061dde9675a"].subtitle'), {
    nl: '112 kWp, Guinness World Record voor de grootste zonne-installatie op een binnenvaartschip.',
    en: '112 kWp, Guinness World Record for the largest solar installation on an inland vessel.',
    de: '112 kWp, Guinness-Weltrekord für die größte Solaranlage auf einem Binnenschiff.' }],
  [S(STEPS, 'steps[_key=="555d87dc67a1"].blurb'), {
    nl: 'Voordat we in de details duiken, beginnen we graag met een persoonlijk gesprek. Dan bespreken we je wensen en onderzoeken we hoe we kunnen samenwerken.',
    en: 'Before we dive into details, we like to begin with a personal meeting. We discuss your needs and explore how we can work together.',
    de: 'Bevor wir in die Details gehen, starten wir gern mit einem persönlichen Gespräch. Dabei besprechen wir Ihre Anforderungen und klären, wie wir zusammenarbeiten können.' }],
  [S(STEPS, 'steps[_key=="893b8acc180f"].blurb'), {
    nl: 'Na de kennismaking bekijken we het General Arrangement (GA)-plan en de operationele gegevens van je schip.',
    en: 'After our introduction, we review your vessel’s General Arrangement (GA) plan and operational data.',
    de: 'Nach dem Erstgespräch prüfen wir den Generalplan (General Arrangement, GA) und die Betriebsdaten Ihres Schiffes.' }],
  [S(STEPS, 'steps[_key=="f628e86a7c03"].blurb'), {
    nl: 'Op basis van je schip en de operationele gegevens maken we een plan. We presenteren het helder, met de voordelen, kostenbesparingen en milieueffecten.',
    en: 'Based on your vessel and operational data, we develop a plan. We present it clearly, highlighting benefits, cost savings, and environmental impact.',
    de: 'Auf Basis Ihres Schiffes und Ihrer Betriebsdaten erstellen wir einen Plan. Wir stellen ihn übersichtlich dar, mit Nutzen, Kosteneinsparungen und Umweltwirkung.' }],
  // FAQ-vraag 1: alleen de Nederlandse vraag is in het Word-bestand aangepast (zonder "de"); en/de blijven zoals ze zijn.
  [S(FAQ, 'categories[_key=="5e90e2dbe5be"].items[_key=="f181d823ead7"].question'), { nl: 'Wat is Solar Flatrack?' }],
  [S(FAQ, 'categories[_key=="5e90e2dbe5be"].items[_key=="f181d823ead7"].answer'), {
    nl: 'De Solar Flatrack is het zonnesysteem van Wattlab voor kustvaartschepen. Het zet ongebruikte dekruimte om in een betrouwbare bron van schone energie, zonder de laadoperaties te hinderen.',
    en: "The Solar Flatrack is Wattlab's solar system for coasters. It turns unused deck space into a reliable source of clean energy without affecting cargo operations.",
    de: 'Das Solar Flatrack ist das Solarsystem von Wattlab für Küstenmotorschiffe. Es macht ungenutzte Deckfläche zu einer zuverlässigen Quelle sauberer Energie, ohne den Ladebetrieb zu beeinträchtigen.' }],
  [S(FAQ, 'categories[_key=="5e90e2dbe5be"].items[_key=="d2ca8161da6a"].answer'), {
    nl: 'Voor schepen met twistlocks op het dek is er de TL-versie. Voor schepen zonder bevestigingspunten kunnen er moeren op het dek gelast worden waarop de TS-versie wordt gemonteerd.',
    en: 'For vessels with twistlocks on deck there is the TL version. For vessels without mounting points, nuts can be welded onto the deck, onto which the TS version is mounted.',
    de: 'Für Schiffe mit Twistlocks an Deck gibt es die TL-Version. Für Schiffe ohne Befestigungspunkte können Muttern auf das Deck geschweißt werden, auf denen die TS-Version montiert wird.' }],
  [S(FAQ, 'categories[_key=="5e90e2dbe5be"].items[_key=="9619515a29e8"].answer'), {
    nl: 'De Flatracks zijn slechts 55 mm hoog en kunnen met maximaal 50 stuks op elkaar worden gestapeld. Zo passen ze in een standaard flatrack en vrachtwagen.',
    en: 'The Flatracks are only 55 mm high and can be stacked up to 50 pieces. This lets them fit in a standard flatrack and truck.',
    de: 'Die Flatracks sind nur 55 mm hoch und lassen sich zu bis zu 50 Stück stapeln. So passen sie in ein Standard-Flatrack und auf einen Lkw.' }],
]

// Zoek de huidige waarde bij een pad als sections[_key=="x"].cards[_key=="y"].title
const getAt = (doc, path) => path.split('.').reduce((o, seg) => {
  if (o == null) return undefined
  const m = seg.match(/^(\w+)\[_key=="(\w+)"\]$/)
  return m ? (o[m[1]] || []).find((x) => x._key === m[2]) : o[seg]
}, doc)

;(async () => {
  const docs = await c.fetch(`*[_id in $ids]`, { ids: [ID, `drafts.${ID}`] })
  const doc = docs.find((d) => d._id === ID)
  if (!doc) throw new Error('Pagina niet gevonden')
  if (docs.length > 1) throw new Error('Er bestaat ook een concept van deze pagina; publiceer of verwijder dat eerst')
  const set = {}
  for (const [path, langs] of CHANGES) {
    const cur = getAt(doc, path)
    if (!cur) throw new Error('Pad niet gevonden: ' + path)
    for (const [l, v] of Object.entries(langs)) {
      if (cur[l] === v) continue
      set[`${path}.${l}`] = v
      console.log(`[${l}] ${path.replace(/sections\[_key=="\w+"\]\./, '').replace(/\[_key=="(\w{4})\w*"\]/g, '[$1]')}\n   was:  ${cur[l]}\n   nu:   ${v}`)
    }
  }
  console.log(`\n${Object.keys(set).length} velden wijzigen`)
  if (apply && Object.keys(set).length) {
    fs.mkdirSync('../backups', { recursive: true })
    fs.writeFileSync(`../backups/solar-flatrack-tekst-${dataset}-${Date.now()}.json`, JSON.stringify(doc, null, 2))
    await c.patch(ID).ifRevisionId(doc._rev).set(set).commit()
    console.log('Klaar, back-up staat in ../backups.')
  } else console.log('Dry-run, niets gewijzigd.')
})()
