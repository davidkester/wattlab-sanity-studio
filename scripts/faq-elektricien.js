// Voegt op de About-pagina de FAQ-vraag over elektricienwerk toe, direct na de vraag over service en onderhoud.
// Gebruik: DATASET=production APPLY=1 CONFIRM_PRODUCTION=ja npx sanity exec scripts/faq-elektricien.js --with-user-token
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
  const key = 'e1ec7r1c1en1'
  const str = (nl, en, de) => ({ _type: 'localizedString', nl, en, de })
  const txt = (nl, en, de) => ({ _type: 'localizedText', nl, en, de })
  const item = {
    _key: key, _type: 'faqItem',
    question: str('Verricht Wattlab ook elektricienwerk?', 'Does Wattlab also do electrician work?', 'Führt Wattlab auch Elektrikerarbeiten aus?'),
    answer: txt(
      'Ja, dat doen we inderdaad. We verrichten elektrotechnisch werk aan boord, zoals storingen oplossen, verdeelkasten aanpassen en nieuwe apparatuur aansluiten. Op de pagina Service zie je wat we allemaal aanbieden.',
      'Yes, we do. We carry out electrical work on board, such as fault finding, modifying distribution boards and connecting new equipment. Our Service page shows everything we offer.',
      'Ja, das tun wir. Wir führen elektrotechnische Arbeiten an Bord aus, zum Beispiel Störungen beheben, Verteilerkästen anpassen und neue Geräte anschließen. Auf unserer Seite „Service“ sehen Sie, was wir alles anbieten.'
    ),
  }

  for (const docId of [id, `drafts.${id}`]) {
    const d = await c.getDocument(docId)
    if (!d) { console.log('(geen)', docId); continue }
    const cat = d.sections.find((s) => s._key === 'd3692b5c7530')?.categories.find((x) => x._key === '46b80f939444')
    if (!cat || !cat.items.some((i) => i._key === 'b21c59da9ec2')) throw new Error('FAQ-plek niet gevonden in ' + docId)
    if (cat.items.some((i) => i._key === key)) { console.log('staat er al:', docId); continue }
    fs.writeFileSync(`/Users/jochemlauret/Documents/Coding/Wattlab/backups/voor-faq-elektricien-${dataset}-${docId}.json`, JSON.stringify(d))
    console.log('toevoegen aan', docId)
    if (process.env.APPLY === '1') {
      const r = await c.patch(docId).ifRevisionId(d._rev).insert('after', `${items}[_key=="b21c59da9ec2"]`, [item]).commit()
      const after = r.sections.find((s) => s._key === 'd3692b5c7530').categories.find((x) => x._key === '46b80f939444').items
      console.log('klaar:', after.map((i) => i.question.nl))
    } else console.log('droogloop')
  }
})()
