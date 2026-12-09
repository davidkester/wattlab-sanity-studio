// Zet de menulabels (nu gewone tekst) om naar een label per taal. Bestaande tekst gaat naar het Engels;
// Nederlands en Duits blijven leeg zodat de Studio ze als "ontbreekt" markeert.
// Gebruik: DATASET=vertalingen-test APPLY=1 npx sanity exec scripts/migrate-navigation.js --with-user-token
const { getCliClient } = require('sanity/cli')
;(async () => {
  const dataset = process.env.DATASET || 'vertalingen-test'
  if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('Zet CONFIRM_PRODUCTION=ja voor production')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, perspective: 'raw', useCdn: false })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  console.log('Dataset:', c.config().dataset)
  const conv = (l) => (typeof l === 'string' ? { _type: 'localizedString', en: l } : l)
  const docs = await c.fetch(`*[_type=="navigation"]`)
  const tx = c.transaction()
  for (const d of docs) {
    const items = (d.items || []).map((i) => ({ ...i, label: conv(i.label), children: i.children?.map((ch) => ({ ...ch, label: conv(ch.label) })) }))
    items.forEach((i) => { if (!i.children) delete i.children })
    tx.patch(d._id, (p) => p.set({ items }))
    console.log('navigation', d._id, items.map((i) => i.label.en).join(', '))
  }
  if (process.env.APPLY === '1') { const r = await tx.commit(); console.log('klaar', r.transactionId) } else console.log('droogloop (APPLY=1 om uit te voeren)')
})()
