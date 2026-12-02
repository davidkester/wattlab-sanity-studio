// Voegt de Duitse tekst van het contactblok toe aan siteSettings.
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/sitesettings-de.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')
;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  for (const id of ['siteSettings', 'drafts.siteSettings']) {
    const d = await c.getDocument(id)
    if (!d) continue
    if (d.contactTexts?.de?.heading) { console.log(id, 'heeft al Duits'); continue }
    fs.writeFileSync(`/Users/jochemlauret/Documents/Coding/Wattlab/backups/voor-sitesettings-de-${dataset}-${id}.json`, JSON.stringify(d))
    const de = { heading: 'Wir denken gerne mit.', description: 'Schreiben Sie uns oder rufen Sie uns an. Wir überlegen gerne gemeinsam mit Ihnen, wie wir Ihr Schiff zukunftssicher machen.' }
    console.log(id, '->', de.heading)
    if (process.env.APPLY === '1') await c.patch(id).ifRevisionId(d._rev).set({ 'contactTexts.de': de }).commit()
  }
  console.log(process.env.APPLY === '1' ? 'klaar' : 'droogloop')
})()
