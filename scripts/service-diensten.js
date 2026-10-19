// Service-pagina: de acht losse tekstblokken worden één sectie "Diensten" (overzicht + zes uitgewerkte diensten met
// eerste zin + korte punten). PLC-besturing, communicatie en laagspanning zijn samengevoegd. Plus eigen SEO.
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/service-diensten.js --with-user-token
const fs = require('fs')
const crypto = require('crypto')
const { getCliClient } = require('sanity/cli')
const key = () => crypto.randomBytes(6).toString('hex')
const LANGS = ['nl', 'en', 'de']
const S = (nl, en, de) => ({ _type: 'localizedString', nl, en, de })
const T = (nl, en, de) => ({ _type: 'localizedText', nl, en, de })
const first = (v) => { const m = String(v || '').match(/^([\s\S]+?[.!?])(\s|$)/); return m ? m[1] : String(v || '') }
const firstL = (d) => T(...LANGS.map((l) => first(d?.[l])))

const EXTRA = [
  { icon: 'wrench', summary: T('Storingen, aanpassingen en nieuwe apparatuur aan boord.', 'Fault finding, modifications and new equipment on board.', 'Störungsbehebung, Änderungen und neue Geräte an Bord.'),
    bullets: [S('Storingen oplossen', 'Fault finding', 'Störungen beheben'), S('Verdeelkasten aanpassen en componenten vervangen', 'Modifying distribution boards and replacing components', 'Verteilerkästen anpassen und Komponenten ersetzen'), S('Nieuwe apparatuur aansluiten en installaties controleren', 'Connecting new equipment and inspecting installations', 'Neue Geräte anschließen und Anlagen prüfen')] },
  null, // samengevoegd: besturing en communicatie
  { icon: 'chart', summary: T('Betrouwbare data over verbruik, opbrengst en belasting.', 'Reliable data on consumption, yield and load.', 'Verlässliche Daten zu Verbrauch, Ertrag und Last.'),
    bullets: [S('Tijdelijke of permanente metingen', 'Temporary or permanent measurements', 'Temporäre oder permanente Messungen'), S('Energiemeters, dataloggers en Modbus-apparatuur', 'Energy meters, data loggers and Modbus equipment', 'Energiezähler, Datenlogger und Modbus-Geräte'), S('Remote dashboards', 'Remote dashboards', 'Remote-Dashboards')] },
  { icon: 'solar-panel', summary: T("Zonne-energie en accu's veilig aansluiten op het boordnet.", "Connecting solar and batteries safely to the ship's grid.", 'Solarenergie und Batterien sicher an das Bordnetz anschließen.'),
    bullets: [S('AC-combinerkasten, transformatoren en omvormers', 'AC combiner boxes, transformers and inverters', 'AC-Combiner-Kästen, Transformatoren und Wechselrichter'), S('Contactoren en beveiligingen', 'Contactors and protection', 'Schütze und Schutzeinrichtungen'), S('Monitoring en besturingslogica', 'Monitoring and control logic', 'Monitoring und Steuerungslogik')] },
  { icon: 'plug', summary: T('Verdeel-, PLC-, meet- en combinerkasten ontwerpen, bouwen en testen.', 'Designing, building and testing distribution, PLC, metering and combiner cabinets.', 'Verteiler-, SPS-, Mess- und Combiner-Schränke entwerfen, bauen und testen.'),
    bullets: [S('Kleine verdeelkasten en PLC-kasten', 'Small distribution and PLC cabinets', 'Kleine Verteiler- und SPS-Schränke'), S('Meetkasten en AC-combinerkasten', 'Metering cabinets and AC combiner boxes', 'Messschränke und AC-Combiner-Kästen'), S('Componenten zoals MCCB’s, relais en WAGO-modules', 'Components such as MCCBs, relays and WAGO modules', 'Komponenten wie MCCBs, Relais und WAGO-Module')] },
  null, null,
  { icon: 'handshake', summary: T('Praktisch advies voor energie-upgrades en retrofits.', 'Practical advice for energy upgrades and retrofits.', 'Praxisnahe Beratung für Energie-Upgrades und Nachrüstungen.'),
    bullets: [S('Zonne-energie, accu’s en generatoroptimalisatie beoordelen', 'Assessing solar, batteries and generator optimisation', 'Solarenergie, Batterien und Generatoroptimierung bewerten'), S('Walstroom en monitoringssystemen', 'Shore power and monitoring systems', 'Landstrom und Monitoringsysteme'), S('Een helder concept op basis van metingen en gebruiksprofiel', 'A clear concept based on measurements and usage profile', 'Ein klares Konzept auf Basis von Messungen und Nutzungsprofil')] },
]
const CONTROL = {
  icon: 'gear',
  description: T('Wattlab ontwerpt, programmeert en wijzigt PLC-systemen en lost storingen in communicatie en stuurstroomcircuits op.', 'Wattlab designs, programs and modifies PLC systems and solves faults in communication and control circuits.', 'Wattlab entwirft, programmiert und ändert SPS-Systeme und behebt Störungen in Kommunikation und Steuerstromkreisen.'),
  summary: T('PLC-systemen, communicatie en stuurstroomcircuits.', 'PLC systems, communication and control circuits.', 'SPS-Systeme, Kommunikation und Steuerstromkreise.'),
  bullets: [S('CODESYS en WAGO 750 I/O-systemen', 'CODESYS and WAGO 750 I/O systems', 'CODESYS und WAGO-750-I/O-Systeme'), S('Modbus RTU, Modbus TCP en RS485', 'Modbus RTU, Modbus TCP and RS485', 'Modbus RTU, Modbus TCP und RS485'), S('24 VDC-systemen en relaislogica', '24 VDC systems and relay logic', '24-VDC-Systeme und Relaislogik'), S('Koppeling met het IAS of automatiseringssysteem van het schip', "Links with the vessel's IAS or automation system", 'Kopplung mit dem IAS oder Automatisierungssystem des Schiffes')],
}

;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.APPLY === '1' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  const id = '5c983f76-45f8-4ed7-8105-520fac3ddd4f'
  const doc = await c.getDocument(id)
  if (!doc) throw new Error('Service-pagina niet gevonden')
  const draft = await c.getDocument('drafts.' + id)
  if (draft) console.log('LET OP: er bestaat een concept van de Service-pagina; dat blijft ongemoeid (publiceer of verwijder het zelf).')
  if ((doc.sections || []).some((s) => s._type === 'serviceListSection')) throw new Error('Pagina heeft al een diensten-sectie')
  const hero = doc.sections.find((s) => s._type === 'heroSection')
  const splits = doc.sections.filter((s) => s._type === 'splitHeroSection')
  if (!hero || splits.length < 8) throw new Error('Verwachte secties ontbreken (' + splits.length + ' split-secties)')
  const clean = (h) => S(...LANGS.map((l) => String(h?.[l] || '').replace(/~/g, '')))
  const mk = (i) => ({ _key: key(), _type: 'service', title: clean(splits[i].heading), summary: EXTRA[i].summary, description: firstL(splits[i].description), bullets: EXTRA[i].bullets.map((b) => ({ ...b, _key: key() })), iconName: EXTRA[i].icon, sharedImage: splits[i].sharedImage })
  const control = { _key: key(), _type: 'service', title: S('Besturing en communicatie', 'Control and communication', 'Steuerung und Kommunikation'), summary: CONTROL.summary, description: CONTROL.description, bullets: CONTROL.bullets.map((b) => ({ ...b, _key: key() })), iconName: CONTROL.icon, sharedImage: splits[1].sharedImage }
  const services = [mk(0), control, mk(2), mk(3), mk(4), mk(7)]
  const section = {
    _key: key(), _type: 'serviceListSection', heading: S('Wat we doen', 'What we do', 'Was wir tun'), services,
    ctaTitle: S('Een storing of aanpassing aan boord?', 'A fault or modification on board?', 'Eine Störung oder Änderung an Bord?'),
    ctaLabel: S('Neem contact op', 'Get in touch', 'Kontakt aufnehmen'), ctaHref: '#ContactForm',
  }
  const heroNew = { ...hero, primaryCtaLabel: S('Neem contact op', 'Get in touch', 'Kontakt aufnehmen'), primaryCtaHref: '#ContactForm', primaryCtaColor: 'primary' }
  const seo = {
    seoTitle: S('Elektrotechnische service en automatisering voor schepen', 'Electrical service and automation for vessels', 'Elektrotechnischer Service und Automatisierung für Schiffe'),
    seoDescription: T('Storingen, PLC-besturing, meet- en monitoringssystemen en integratie van zonne-energie en accu’s aan boord: praktisch elektrotechnisch werk voor scheepseigenaren en werven.', 'Fault finding, PLC control, measuring and monitoring systems and integration of solar and batteries on board: practical electrical work for ship owners and shipyards.', 'Störungsbehebung, SPS-Steuerung, Mess- und Monitoringsysteme sowie Integration von Solarenergie und Batterien an Bord: praxisnahe Elektrotechnik für Schiffseigner und Werften.'),
  }
  console.log('diensten:', services.map((s) => s.title.nl).join(' | '))
  console.log('voorbeeld beschrijving nl:', services[0].description.nl)
  fs.writeFileSync('/Users/jochemlauret/Documents/Coding/Wattlab/backups/service-voor-diensten.json', JSON.stringify(doc))
  if (process.env.APPLY === '1') { const r = await c.patch(id).set({ sections: [heroNew, section], ...seo }).commit(); console.log('klaar', r._rev) } else console.log('droogloop')
})()
