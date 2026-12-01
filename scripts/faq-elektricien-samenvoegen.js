// Voegt op de About-pagina de vragen over service/onderhoud en elektricienwerk samen, met een link naar de servicepagina.
// Gebruik: DATASET=production APPLY=1 CONFIRM_PRODUCTION=ja npx sanity exec scripts/faq-elektricien-samenvoegen.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')
;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  console.log('Dataset:', dataset)

  const id = '3e940ec5-b0cb-4da5-beb3-1cbf1ebbd03f'
  const items = 'sections[_key=="d3692b5c7530"].categories[_key=="46b80f939444"].items'
  const keep = 'b21c59da9ec2', drop = 'e1ec7r1c1en1'
  const str = (nl, en, de) => ({ _type: 'localizedString', nl, en, de })
  const txt = (nl, en, de) => ({ _type: 'localizedText', nl, en, de })
  const question = str(
    'Verricht Wattlab ook elektricienwerk, service en onderhoud aan boord?',
    'Does Wattlab also do electrician work, service and maintenance on board?',
    'Übernimmt Wattlab auch Elektrikerarbeiten, Service und Wartung an Bord?'
  )
  const answer = txt(
    'Ja, dat doen we inderdaad. Wattlab biedt elektrotechnische service en automatisering aan boord: storingen oplossen, verdeelkasten aanpassen, nieuwe apparatuur aansluiten, PLC-besturing, meet- en monitoringssystemen en de integratie van zonne-energie en accusystemen in bestaande installaties. Op [de pagina Service](/service) zie je wat we allemaal aanbieden.',
    'Yes, we do. Wattlab offers electrical service and automation on board: fault finding, modifying distribution boards, connecting new equipment, PLC control, measurement and monitoring systems, and integrating solar and battery systems into existing installations. [Our Service page](/service) shows everything we offer.',
    'Ja, das tun wir. Wattlab bietet elektrotechnischen Service und Automatisierung an Bord: Störungen beheben, Verteilerkästen anpassen, neue Geräte anschließen, SPS-Steuerung, Mess- und Monitoringsysteme sowie die Integration von Solar- und Batteriesystemen in bestehende Anlagen. [Auf unserer Seite „Service“](/service) sehen Sie, was wir alles anbieten.'
  )

  for (const docId of [id, `drafts.${id}`]) {
    const d = await c.getDocument(docId)
    if (!d) { console.log('(geen)', docId); continue }
    const cat = d.sections.find((s) => s._key === 'd3692b5c7530')?.categories.find((x) => x._key === '46b80f939444')
    const old = cat?.items.find((i) => i._key === keep)
    if (!old) throw new Error('FAQ-vraag niet gevonden in ' + docId)
    if (!cat.items.some((i) => i._key === drop)) { console.log('al samengevoegd:', docId); continue }
    // Niets overschrijven dat intussen in de Studio is aangepast
    if (old.question.nl !== 'Biedt Wattlab ook service en onderhoud aan boord?') throw new Error('Vraag is intussen aangepast in ' + docId)
    console.log('huidig antwoord:', old.answer.nl)
    console.log('huidig nieuw   :', cat.items.find((i) => i._key === drop).answer.nl)
    fs.writeFileSync(`/Users/jochemlauret/Documents/Coding/Wattlab/backups/voor-faq-samenvoegen-${dataset}-${docId}.json`, JSON.stringify(d))
    if (process.env.APPLY === '1') {
      const r = await c.patch(docId).ifRevisionId(d._rev)
        .set({ [`${items}[_key=="${keep}"].question`]: question, [`${items}[_key=="${keep}"].answer`]: answer })
        .unset([`${items}[_key=="${drop}"]`]).commit()
      const after = r.sections.find((s) => s._key === 'd3692b5c7530').categories.find((x) => x._key === '46b80f939444').items
      console.log('klaar:', after.map((i) => i.question.nl))
    } else console.log('droogloop')
  }
})()
