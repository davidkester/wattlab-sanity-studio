// Inhoudelijke correcties: BRF Froan-levering (Q1 2027), certificeringen WEstack (AS/NZS 4777.2, ISO 13849-1),
// verwijderen van het "(DUTCH)"-artikel en twee ongebruikte placeholder-afbeeldingen.
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/inhoud-correcties.js --with-user-token
const fs = require('fs')
const { getCliClient } = require('sanity/cli')

const dataset = process.env.DATASET
if (!dataset) throw new Error('Zet DATASET')
if (dataset === 'production' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('Zet CONFIRM_PRODUCTION=ja')
const apply = process.env.APPLY === '1'
const c = getCliClient().withConfig({ dataset, useCdn: false, perspective: 'raw' })
if (c.config().dataset !== dataset) throw new Error('Verkeerde dataset')

const PAGES_ID = 'bb6b5971-0046-4784-b71a-806028b62c7f'
const DUTCH_POST = '4c4973d4-0161-4066-b73d-774183ccb984'
const META_ID = '901d0e8d-5840-41ae-9f81-c809577ce9d4'
const PLACEHOLDERS = ['7d303f9f-6e1d-4c1e-bf05-ecf8fb545075', '96edb23f-ed9a-4b23-84da-8ab21dfd5bcc']

;(async () => {
  const ids = (id) => [id, `drafts.${id}`]
  const all = await c.fetch(`*[_id in $ids]`, { ids: [...ids(PAGES_ID), ...ids('0b89c66e-dd5e-4993-a4b8-3622bfbc01d8'), ...ids(DUTCH_POST), META_ID, ...PLACEHOLDERS.flatMap(ids)] })
  const byId = Object.fromEntries(all.map((d) => [d._id, d]))
  const patches = []

  // 1. BRF Froan levering
  for (const id of ids(PAGES_ID)) {
    const d = byId[id]
    if (!d) continue
    const si = d.sections.findIndex((s) => s.projects)
    const pi = d.sections[si].projects.findIndex((p) => p.name?.en === 'BRF Froan')
    const fi = d.sections[si].projects[pi].facts.findIndex((f) => f.label?.en === 'Delivery')
    if (fi < 0) throw new Error('Feit Delivery niet gevonden')
    const base = `sections[${si}].projects[${pi}].facts[${fi}].value`
    patches.push({ id, doc: d, set: { [`${base}.nl`]: 'Q1 2027', [`${base}.en`]: 'Q1 2027', [`${base}.de`]: 'Q1 2027' }, label: `BRF Froan levering (${id.slice(0, 8)})` })
  }

  // 2. Certificeringen WEstack
  for (const id of ids('0b89c66e-dd5e-4993-a4b8-3622bfbc01d8')) {
    const d = byId[id]
    if (!d) continue
    for (let si = 0; si < d.sections.length; si++) {
      const rows = d.sections[si].rows
      if (!rows) continue
      const ri = rows.findIndex((r) => r.label?.en === 'Certifications')
      if (ri < 0) continue
      const set = {}
      for (const l of ['nl', 'en', 'de']) {
        const from = rows[ri].value[l]
        const to = from.replace(/\bISO 13849(?!-)/, 'ISO 13849-1').replace(/\bAS4777\b/, 'AS/NZS 4777.2')
        if (to !== from) set[`sections[${si}].rows[${ri}].value.${l}`] = to
      }
      if (Object.keys(set).length) patches.push({ id, doc: d, set, label: `Certificeringen (${id.slice(0, 8)})` })
    }
  }

  // 3. Vertaal-koppeling van het (DUTCH)-artikel losmaken
  const meta = byId[META_ID]
  const metaPatch = meta && meta.translations.some((t) => t._key === 'en')

  const deletes = [...ids(DUTCH_POST), ...PLACEHOLDERS.flatMap(ids)].filter((i) => byId[i])

  patches.forEach((p) => console.log(p.label, JSON.stringify(p.set)))
  if (metaPatch) console.log(`Koppeling: en-vertaling uit ${META_ID} halen`)
  console.log('Verwijderen:', deletes.map((i) => `${i} (${byId[i].title || byId[i].name})`).join('\n  '))
  console.log(apply ? '\nTOEPASSEN' : '\nDry-run, niets gewijzigd.')
  if (!apply) return

  const dir = '/Users/jochemlauret/Documents/Coding/Wattlab/backups'
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(`${dir}/inhoud-correcties-${Date.now()}.json`, JSON.stringify(all, null, 2))
  for (const p of patches) await c.patch(p.id).ifRevisionId(p.doc._rev).set(p.set).commit()
  if (metaPatch) await c.patch(META_ID).ifRevisionId(meta._rev).unset(['translations[_key=="en"]']).commit()
  for (const i of deletes) await c.delete(i)
  console.log('Klaar.')
})()
