// Voegt de FAQ-sectie als laatste sectie toe aan About, Battery en Solar (short-sea), en zet het FAQ-menu-item op #faq.
// Gebruik: DATASET=production APPLY=1 CONFIRM_PRODUCTION=ja npx sanity exec scripts/faq-toevoegen.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')
;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  console.log('Dataset:', dataset)
  const faq = JSON.parse(fs.readFileSync('scripts/out/faq-secties.json', 'utf8'))
  const targets = [
    ['3e940ec5-b0cb-4da5-beb3-1cbf1ebbd03f', faq.about], ['drafts.3e940ec5-b0cb-4da5-beb3-1cbf1ebbd03f', faq.about],
    ['0b89c66e-dd5e-4993-a4b8-3622bfbc01d8', faq.battery], ['drafts.0b89c66e-dd5e-4993-a4b8-3622bfbc01d8', faq.battery],
    ['bca47004-1c56-4bab-b221-362aebc58390', faq.solar], ['drafts.bca47004-1c56-4bab-b221-362aebc58390', faq.solar],
  ]
  const before = {}
  const tx = c.transaction()
  for (const [id, section] of targets) {
    const d = await c.getDocument(id)
    if (!d) { console.log('(geen)', id); continue }
    before[id] = d
    if ((d.sections || []).some((s) => s._type === 'faqSection')) { console.log('heeft al FAQ:', id); continue }
    tx.patch(id, (p) => p.insert('after', 'sections[-1]', [section]))
    console.log('FAQ toevoegen aan', id, `(${(d.sections || []).length} secties)`)
  }
  // Menu: FAQ-item wijst naar de About-pagina met anker #faq
  for (const id of ['1125171f-a47a-44df-a361-1b6ceed9b623', 'drafts.1125171f-a47a-44df-a361-1b6ceed9b623']) {
    const n = await c.getDocument(id); if (!n) continue
    before[id] = n
    const about = '3e940ec5-b0cb-4da5-beb3-1cbf1ebbd03f'
    n.items.forEach((it, i) => (it.children || []).forEach((ch, j) => {
      if (ch.pageRef?._ref === about && /faq/i.test(JSON.stringify(ch.label))) {
        tx.patch(id, (p) => p.set({ [`items[_key=="${it._key}"].children[_key=="${ch._key}"].customUrl`]: '#faq' })); console.log('menu FAQ ->', id)
      }
    }))
  }
  fs.writeFileSync('/Users/jochemlauret/Documents/Coding/Wattlab/backups/voor-faq-' + dataset + '.json', JSON.stringify(before))
  if (process.env.APPLY === '1') { const r = await tx.commit(); console.log('klaar', r.transactionId) } else console.log('droogloop')
})()
