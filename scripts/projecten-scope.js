// Projecten: bij elk gegeven vastleggen wie het heeft geleverd (Wattlab / project / aan boord).
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/projecten-scope.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')
;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.APPLY === '1' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  const id = 'bb6b5971-0046-4784-b71a-806028b62c7f'
  const d = await c.getDocument(id)
  const sec = d.sections.find((s) => s._type === 'projectCasesSection')
  const scopeOf = (label) => (/zonnecapaciteit/i.test(label) ? 'wattlab' : /systeemintegrator|levering/i.test(label) ? 'project' : 'onboard')
  const set = {}
  for (const p of sec.projects) for (const f of p.facts || []) {
    const s = scopeOf(f.label?.nl || '')
    set[`sections[_key=="${sec._key}"].projects[_key=="${p._key}"].facts[_key=="${f._key}"].scope`] = s
    console.log(p.name.nl.padEnd(16), (f.label?.nl || '').padEnd(24), '→', s)
  }
  fs.writeFileSync('/Users/jochemlauret/Documents/Coding/Wattlab/backups/projecten-voor-scope.json', JSON.stringify(d))
  if (process.env.APPLY === '1') { const r = await c.patch(id).set(set).commit(); console.log('klaar', r._rev) } else console.log('droogloop')
})()
