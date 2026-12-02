// Voegt ES-TRIN 2025/1 toe aan de certificeringen in de specificatietabel van de Battery-pagina.
// Gebruik: DATASET=production APPLY=1 CONFIRM_PRODUCTION=ja npx sanity exec scripts/battery-estrin.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')
;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  console.log('Dataset:', dataset)
  const ADD = 'ES-TRIN 2025/1'
  for (const id of ['0b89c66e-dd5e-4993-a4b8-3622bfbc01d8', 'drafts.0b89c66e-dd5e-4993-a4b8-3622bfbc01d8']) {
    const d = await c.getDocument(id)
    if (!d) { console.log('(geen)', id); continue }
    const sec = d.sections.find((x) => x._type === 'specsTableSection')
    const row = sec?.rows.find((r) => r.label?.nl === 'Certificeringen')
    if (!row) throw new Error('Rij Certificeringen niet gevonden in ' + id)
    const set = {}
    for (const lang of ['nl', 'en', 'de']) {
      const cur = row.value[lang] || ''
      if (cur.includes(ADD)) { console.log(lang, 'heeft het al'); continue }
      set[`sections[_key=="${sec._key}"].rows[_key=="${row._key}"].value.${lang}`] = `${cur.replace(/[\s,]+$/, '')}, ${ADD}`
    }
    if (!Object.keys(set).length) continue
    fs.writeFileSync(`/Users/jochemlauret/Documents/Coding/Wattlab/backups/voor-estrin-${dataset}-${id}.json`, JSON.stringify(d))
    console.log(id, '->', Object.values(set)[0].slice(-60))
    if (process.env.APPLY === '1') { const r = await c.patch(id).ifRevisionId(d._rev).set(set).commit(); console.log('klaar', r._id) } else console.log('droogloop')
  }
})()
