// Vult ontbrekende Duitse alt-teksten/bijschriften van alle gedeelde afbeeldingen aan en corrigeert fouten in NL/EN
// (Europort i.p.v. Eurosport, Berge Rederi, "Flying Focus" is de fotograaf, enz.).
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/bilder-alts.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')
// id-voorvoegsel: { nl:[alt,bijschrift], en:[alt,bijschrift], de:[alt,bijschrift] } (bijschrift weggelaten = zelfde als alt)
const M = {
  '048bbccb': { de: ['MS Vertom Annette mit Solarpaneelen von Wattlab'] },
  '0730be9f': { de: ['Solarpaneel-Flatrack', 'Flatrack-Gabel'] },
  '1007e48f': { en: ['WEstack in a studio setting'], de: ['WEstack in Studioumgebung'] },
  '10d3dda1': { de: ['BM-Combiner-Schrank'] },
  '11943d21': { nl: ['De MS Helios met zonnepanelen van Wattlab geïnstalleerd op de luiken'], en: ['The MS Helios with solar panels from Wattlab installed on the hatches'], de: ['Die MS Helios mit Solarpaneelen von Wattlab auf den Luken'] },
  '1658aff0': { de: ['Inbetriebnahme der Anschlusspunkte und Kabel der Solarpaneele auf dem Hauptdeck'] },
  '1f90dbf7': { de: ['MS Vertom Tula von hinten mit Solarpaneelen von Wattlab', 'MS Vertom Tula mit Solarpaneelen von Wattlab'] },
  '28428793': { nl: ['Wattlab geeft een hand aan Berge Rederi bij Europort 2025'], en: ['Handshake between Wattlab and Berge Rederi at Europort 2025'], de: ['Handschlag zwischen Wattlab und Berge Rederi auf der Europort 2025'] },
  '29459c32': { nl: ['Opgestapelde Solar Flatracks op het schip Vertom Tula'], en: ['Stacked Solar Flatracks on the ship Vertom Tula'], de: ['Gestapelte Solar Flatracks auf dem Schiff Vertom Tula'] },
  '2c4776ad': { en: ['Wattlab battery on the deck of an inland vessel', 'Wattlab battery on the deck of an inland vessel'], de: ['Wattlab-Batterie auf dem Deck eines Binnenschiffs'] },
  '2e442b5b': { de: ['Wattlab-Logo auf der Oberseite von Solarpaneelen'] },
  '36329505': { nl: ['Zenit cabinet aan boord van een schip'], en: ['Zenit cabinet on board a ship'], de: ['Zenit-Schaltschrank an Bord eines Schiffes'] },
  '37787ee6': { nl: ['Binnenvaartschip MS Blue Marlin met zonnepanelen van Wattlab', 'Bovenaanzicht van de MS Blue Marlin met zonnepanelen'], en: ['Inland vessel MS Blue Marlin with solar panels from Wattlab', 'Top view of MS Blue Marlin with solar panels'], de: ['Binnenschiff MS Blue Marlin mit Solarpaneelen von Wattlab', 'Draufsicht auf die MS Blue Marlin mit Solarpaneelen'] },
  '3ac028e7': { nl: ['Render van de WEstack-batterij voor de binnenvaart'], en: ['Render of the WEstack battery for inland vessels'], de: ['Rendering der WEstack-Batterie für die Binnenschifffahrt'] },
  '3e810cd8': { nl: ['Een medewerker van Wattlab meet elektrische waarden samen met de hoofdwerktuigkundige'], en: ['A Wattlab employee measuring electrical values together with the chief engineer'], de: ['Ein Wattlab-Mitarbeiter misst gemeinsam mit dem Leitenden Ingenieur elektrische Werte'] },
  '5293a19f': { nl: ["Zonnepanelen van Wattlab op het dek van MS Vertom Tula", "44 zonnepanelen van Wattlab op het dek van MS Vertom Tula"], en: ['Solar panels from Wattlab on the deck of MS Vertom Tula', '44 solar panels from Wattlab on the deck of MS Vertom Tula'], de: ['Solarpaneele von Wattlab auf dem Deck der MS Vertom Tula', '44 Solarpaneele von Wattlab auf dem Deck der MS Vertom Tula'] },
  '6296869a': { de: ['MS Blue Marlin auf der Werft De Gerlien van Tiem mit Solarpaneelen von Wattlab'] },
  '686ed54b': { de: ['Installation von Solarpaneelen in Harlingen mit drei Wattlab-Mitarbeitern'] },
  '68c4b47e': { nl: ['MS Vertom Tula met zonnepanelen van Wattlab aan boord', 'MS Vertom Tula met zonnepanelen van Wattlab aan boord (foto: Flying Focus)'], en: ['MS Vertom Tula with solar panels from Wattlab on deck', 'MS Vertom Tula with solar panels from Wattlab on deck (photo: Flying Focus)'], de: ['MS Vertom Tula mit Solarpaneelen von Wattlab an Bord', 'MS Vertom Tula mit Solarpaneelen von Wattlab an Bord (Foto: Flying Focus)'] },
  '70ff5c54': { en: ['Solar panels from Wattlab on a ship with a sunset in the background'], de: ['Solarpaneele von Wattlab auf einem Schiff vor Sonnenuntergang'] },
  '7d9c1598': { nl: ['Medewerker van Wattlab aan het werk aan een schakelkast'], en: ['Wattlab employee working on an electrical cabinet'], de: ['Wattlab-Mitarbeiter bei Arbeiten an einem Schaltschrank'] },
  '82148b7a': { nl: ['Codesys in actie'], en: ['Codesys in action'], de: ['Codesys im Einsatz'] },
  '8aea95a1': { nl: ['MS Vertom Tula met zonnepanelen van Wattlab', 'MS Vertom Tula (foto: Flying Focus)'], en: ['MS Vertom Tula with solar panels from Wattlab', 'MS Vertom Tula (photo: Flying Focus)'], de: ['MS Vertom Tula mit Solarpaneelen von Wattlab', 'MS Vertom Tula (Foto: Flying Focus)'] },
  '8cd1f51d': { en: ['Stacked solar panels from Wattlab on Vertom Tula at Verbrugge Terminals'], de: ['Gestapelte Solarpaneele von Wattlab auf der Vertom Tula bei Verbrugge Terminals'] },
  '94d2b5fb': { de: ['Übereinander gestapelte Solarpaneele (SFR) von Wattlab'] },
  '9a1f5e1f': { de: ['AIS-System an Bord eines Schiffes'], en: ['AIS system on board a ship'] },
  'a2cecc0f': { nl: ['Wattlab-medewerker in de machinekamer van het schip Vertom Tula'], de: ['Wattlab-Mitarbeiter im Maschinenraum des Schiffes Vertom Tula'] },
  'a3d0694c': { de: ['AH-Dashboard mit Einblicken'] },
  'a4f0ed9f': { de: ['Installation von Solarpaneelen in Harlingen mit der Brücke des Schiffes im Hintergrund'] },
  'a556bdb9': { nl: ['Persruimte van Wattlab tijdens Europort 2025'], en: ['Wattlab press room during Europort 2025'], de: ['Pressebereich von Wattlab auf der Europort 2025'] },
  'b10affa2': { nl: ['Render van een scheepsbatterij op een witte achtergrond, gemaakt door Wattlab'], en: ['Render of the ship battery on a white background, made by Wattlab'], de: ['Rendering der Schiffsbatterie von Wattlab vor weißem Hintergrund'] },
  'f592d9bc': { nl: ['Render van een scheepsbatterij op een witte achtergrond, gemaakt door Wattlab'], en: ['Render of the ship battery on a white background, made by Wattlab'], de: ['Rendering der Schiffsbatterie von Wattlab vor weißem Hintergrund'] },
  'b1abf0bf': { en: ['Four-person team tilts a solar panel from Wattlab into position'], de: ['Ein Vierer-Team hebt ein Solarpaneel von Wattlab in Position'] },
  'b6a8d11a': { de: ['WEstack-Binnenschiffsbatterie am Heck eines Schiffes'] },
  'ba97c3d3': { de: ['Sonnenuntergang in Harlingen mit Solarpaneelen von Wattlab im Vordergrund'] },
  'bcc1929e': { de: ['Wattlab-Flagge neben der Vertom-Flagge'] },
  'c03eaaff': { de: ['Codesys VISU auf einem Bildschirm'] },
  'c68edb99': { en: ['Solar panel made by Wattlab, called the Solar Flatrack', 'Solar Flatrack'], de: ['Solarpaneel von Wattlab, genannt Solar Flatrack', 'Solar Flatrack'] },
  'c7ecc66d': { nl: ['Een medewerker van Wattlab verbindt kabels op een schip'], en: ['A Wattlab employee connecting cables on a ship'], de: ['Ein Wattlab-Mitarbeiter verbindet Kabel auf einem Schiff'] },
  'ca2ac478': { de: ['Wattlab-Mitarbeiter nehmen den IBJ Environmental Protection Award 2025 entgegen', 'Wattlab gewinnt den IBJ Environmental Protection Award 2025'] },
  'd1c8b6a2': { de: ['Energieberatung auf einem Bildschirm an Bord eines Schiffes'] },
  'e1715b09': { en: ['The Wattlab power port next to a solar panel with a sunset in the background'], de: ['Der Power Port von Wattlab neben einem Solarpaneel vor Sonnenuntergang'] },
  'eaf4516e': { nl: ['Victron-systeem aan boord van een schip'], en: ['Victron system on board a ship'], de: ['Victron-System an Bord eines Schiffes'] },
  'ed6cb6c6': { de: ['Rendering des Schiffes BRF Froan'] },
  'f6f5b424': { de: ['Test des AH-Strekkar-Systems'] },
  'f915af71': { de: ['Unterzeichnung durch Berge Rederi und Wattlab auf der Europort 2025'], nl: ['Ondertekening door Berge Rederi en Wattlab bij Europort 2025'], en: ['Signing by Berge Rederi and Wattlab at Europort 2025'] },
}
const rnd = () => Math.random().toString(16).slice(2, 14)
;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  console.log('Dataset:', dataset)
  const docs = await c.fetch(`*[_type=="sharedImage"]`)
  fs.writeFileSync(`/Users/jochemlauret/Documents/Coding/Wattlab/backups/voor-bilder-alts-${dataset}.json`, JSON.stringify(docs))
  let n = 0
  for (const d of docs) {
    const base = d._id.replace(/^drafts\./, '')
    const m = M[base.slice(0, 8)]
    if (!m) continue
    const list = Array.isArray(d.captionType) ? d.captionType.map((x) => ({ ...x, value: x.value ? { ...x.value } : null })) : []
    for (const lang of ['nl', 'en', 'de']) {
      if (!m[lang]) continue
      const [alt, cap] = m[lang]
      let it = list.find((x) => x.locale === lang)
      if (!it) { it = { _key: rnd(), _type: 'captionTypeLocalized', locale: lang, value: null }; list.push(it) }
      it.value = { _type: 'captionType', ...(it.value || {}), altText: alt, caption: cap || alt }
    }
    n++
    console.log(d._id.slice(0, 20), '->', list.map((x) => x.locale).join(','))
    if (process.env.APPLY === '1') await c.patch(d._id).ifRevisionId(d._rev).set({ captionType: list }).commit()
  }
  console.log(process.env.APPLY === '1' ? 'klaar' : 'droogloop', n, 'documenten')
})()
