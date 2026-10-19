// Menu: onder "Over ons" een link "Vacatures" naar de vacaturelijst op de About-pagina (#vacancyList).
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/nav-vacatures.js --with-user-token
const fs = require('fs')
const crypto = require('crypto')
const { getCliClient } = require('sanity/cli')
;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.APPLY === '1' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  const ABOUT = '3e940ec5-b0cb-4da5-beb3-1cbf1ebbd03f'
  const before = {}, tx = c.transaction()
  for (const id of ['1125171f-a47a-44df-a361-1b6ceed9b623', 'drafts.1125171f-a47a-44df-a361-1b6ceed9b623']) {
    const d = await c.getDocument(id); if (!d) { console.log('(geen)', id); continue }
    before[id] = d
    const item = (d.items || []).find((i) => i.pageRef?._ref === ABOUT && (i.children || []).length)
    if (!item) { console.log('Over ons-item met submenu niet gevonden in', id); continue }
    if ((item.children || []).some((ch) => ch.customUrl === '#vacancyList')) { console.log('staat er al in', id); continue }
    const child = {
      _key: crypto.randomBytes(6).toString('hex'), _type: 'navChild', openInNewTab: false,
      label: { _type: 'localizedString', nl: 'Vacatures', en: 'Careers', de: 'Karriere' },
      pageRef: { _type: 'reference', _ref: ABOUT }, customUrl: '#vacancyList',
    }
    console.log(id.slice(0, 14), 'voeg toe onder', JSON.stringify(item.label?.nl || item.label), '→ na', item.children.map((x) => x.label?.nl || x.label).join(', '))
    tx.patch(c.patch(id).insert('after', `items[_key=="${item._key}"].children[-1]`, [child]))
  }
  fs.writeFileSync('/Users/jochemlauret/Documents/Coding/Wattlab/backups/nav-voor-vacatures.json', JSON.stringify(before))
  if (process.env.APPLY === '1') { const r = await tx.commit(); console.log('klaar', r.transactionId) } else console.log('droogloop')
})()
