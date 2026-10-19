// Solar-pagina: afwisselend wit/grijs. Verwijdert de losse "Stapelbaar"-sectie (staat al in Specs en FAQ) en zet Regelgeving op een grijze band.
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/solar-ritme.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')
;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.APPLY === '1' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  const base = 'bca47004-1c56-4bab-b221-362aebc58390'
  const before = {}
  const tx = c.transaction()
  for (const id of [base, 'drafts.' + base]) {
    const d = await c.getDocument(id)
    if (!d) { console.log('(geen)', id); continue }
    before[id] = d
    const mount = (d.sections || []).find((s) => s._type === 'splitHeroSection' && JSON.stringify(s.heading || '').toLowerCase().includes('stapel'))
    const reg = (d.sections || []).find((s) => s._type === 'regulationImpactBlockSection')
    const patch = c.patch(id)
    const ops = []
    if (mount) { patch.unset([`sections[_key=="${mount._key}"]`]); ops.push('verwijder Stapelbaar') }
    if (reg) { patch.set({ [`sections[_key=="${reg._key}"].bgColor`]: 'bg-panel' }); ops.push('Regelgeving grijs') }
    console.log(id.slice(0, 16), d.sections.map((s) => s._type).join(' > '), '\n  ->', ops.join(', ') || 'niets te doen')
    if (ops.length) tx.patch(patch)
  }
  fs.writeFileSync('/Users/jochemlauret/Documents/Coding/Wattlab/backups/solar-voor-ritme.json', JSON.stringify(before))
  if (process.env.APPLY === '1') { const r = await tx.commit(); console.log('klaar', r.transactionId) } else console.log('droogloop')
})()
