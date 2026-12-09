// Vult ontbrekende talen in vanuit scripts/out/voorstellen.json. Overschrijft NOOIT een ingevulde taal.
// Gebruik: DATASET=vertalingen-test [APPLY=1] npx sanity exec scripts/fill-translations.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')
;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('Zet CONFIRM_PRODUCTION=ja voor production')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  console.log('Dataset:', c.config().dataset)
  const props = JSON.parse(fs.readFileSync('scripts/out/voorstellen.json', 'utf8'))
  const byDoc = {}
  props.forEach((p) => (byDoc[p.doc] = byDoc[p.doc] || []).push(p))
  const tx = c.transaction(); let n = 0, skipped = 0; const mismatch = []
  for (const [id, list] of Object.entries(byDoc)) {
    const doc = await c.getDocument(id)
    if (!doc) { console.log('ontbreekt document', id); continue }
    const get = (path) => path.split(/\.|\[(\d+)\]/).filter(Boolean).reduce((o, k) => (o == null ? o : o[k]), doc)
    const set = {}
    for (const p of list) {
      const obj = get(p.path)
      if (!obj) { skipped += Object.keys(p.voorstel).length; console.log('pad niet gevonden', id.slice(0, 6), p.path); continue }
      // Alleen invullen als de brontekst nog klopt met wat ik heb vertaald (anders is de pagina intussen aangepast).
      if (p.bron && obj[p.bron] !== p.text) { skipped += Object.keys(p.voorstel).length; mismatch.push(`${id.slice(0, 8)} ${p.path}`); continue }
      for (const [lang, text] of Object.entries(p.voorstel)) {
        if (obj[lang] && String(obj[lang]).trim()) { skipped++; continue } // al ingevuld
        set[`${p.path}.${lang}`] = text; n++
      }
    }
    if (Object.keys(set).length) tx.patch(id, (q) => q.set(set))
  }
  if (mismatch.length) console.log('Brontekst wijkt af (overgeslagen):\n  ' + mismatch.join('\n  '))
  console.log(`${n} velden worden ingevuld, ${skipped} overgeslagen`)
  if (process.env.APPLY === '1') { const r = await tx.commit(); console.log('klaar', r.transactionId) } else console.log('droogloop')
})()
