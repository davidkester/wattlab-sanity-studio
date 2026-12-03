// Eenmalige migratie: pagina's van "een document per taal" naar "één document met alle talen in elk tekstveld".
//
// Gebruik (vanuit de Studio-map):
//   DATASET=vertalingen-test npx sanity exec scripts/migrate-translations.js --with-user-token            (droogdraaien: schrijft alleen naar scripts/out/)
//   DATASET=vertalingen-test APPLY=1 npx sanity exec scripts/migrate-translations.js --with-user-token    (schrijft naar de dataset)
//   DATASET=production APPLY=1 CONFIRM_PRODUCTION=ja npx sanity exec ...                                  (productie: alleen na controle op de testdataset!)
//
// Maak vooraf altijd een back-up:  npx sanity dataset export production backups/....tar.gz
const fs = require('fs')
const path = require('path')
const {getCliClient} = require('sanity/cli')

const LANGS = ['nl', 'en', 'de']
const DATASET = process.env.DATASET || 'vertalingen-test'
const APPLY = process.env.APPLY === '1'
const FIELDS = JSON.parse(fs.readFileSync(path.join(__dirname, 'localized-fields.json'), 'utf8'))

// Paren van losse pagina's die eigenlijk dezelfde pagina in twee talen zijn (zonder koppeling in Sanity).
// De pagina met `keep` blijft bestaan (daar verwijst o.a. de navigatie naar); de andere wordt erin opgenomen en verwijderd.
const PAIRS = [{keep: {slug: 'service', lang: 'en'}, merge: {slug: 'nl-service', lang: 'nl'}}]

const client = getCliClient({apiVersion: '2025-08-22'}).withConfig({dataset: DATASET, useCdn: false, perspective: 'raw'})
if (client.config().dataset !== DATASET) throw new Error('Dataset komt niet overeen: ' + client.config().dataset)
console.log('Dataset:', client.config().dataset)

// --- taaldetectie voor pagina's zonder taalveld (eenvoudig, op veelvoorkomende woorden) ---
const STOP = {
  nl: ['de', 'het', 'een', 'voor', 'van', 'en', 'op', 'met', 'je', 'ons', 'onze', 'binnenvaart', 'schepen', 'zijn', 'wij'],
  en: ['the', 'and', 'for', 'of', 'to', 'with', 'your', 'our', 'is', 'on', 'that', 'vessels', 'we'],
  de: ['der', 'die', 'das', 'und', 'für', 'mit', 'ihre', 'wir', 'ist', 'von', 'schiffe', 'ein'],
}
function allText(v, out = []) {
  if (typeof v === 'string') out.push(v)
  else if (Array.isArray(v)) v.forEach((x) => allText(x, out))
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!k.startsWith('_')) allText(x, out)
  return out
}
function detectLanguage(doc) {
  const words = allText([doc.title, doc.sections]).join(' ').toLowerCase().match(/[a-zäöüß]+/g) || []
  const score = {}
  for (const l of LANGS) score[l] = words.filter((w) => STOP[l].includes(w)).length
  const sorted = LANGS.slice().sort((x, y) => score[y] - score[x])
  const [top, second] = [score[sorted[0]], score[sorted[1]]]
  const confident = words.length >= 30 && top >= 5 && top >= 2 * second
  return {lang: sorted[0], confident, score}
}

// --- samenvoegen van een sectie uit meerdere talen ---
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v)
function localizeNode(primary, others, sectionType) {
  const {string: S = [], text: T = []} = FIELDS[sectionType] || {}
  const walk = (node, peers) => {
    // peers: {lang: node}
    if (Array.isArray(node)) {
      return node.map((item, i) => {
        const matched = {}
        for (const [lang, arr] of Object.entries(peers)) {
          if (!Array.isArray(arr)) continue
          matched[lang] = (item && item._key && arr.find((x) => x && x._key === item._key)) || arr[i]
        }
        return walk(item, matched)
      })
    }
    if (isObj(node)) {
      const out = {}
      for (const [k, v] of Object.entries(node)) {
        const isStr = S.includes(k), isTxt = T.includes(k)
        if ((isStr || isTxt) && typeof v === 'string') {
          const val = {_type: isTxt ? 'localizedText' : 'localizedString'}
          for (const [lang, p] of Object.entries(peers)) {
            const t = isObj(p) ? p[k] : undefined
            if (typeof t === 'string' && t.trim()) val[lang] = t
          }
          out[k] = val
        } else {
          const sub = {}
          for (const [lang, p] of Object.entries(peers)) if (isObj(p) && p[k] !== undefined) sub[lang] = p[k]
          out[k] = walk(v, sub)
        }
      }
      return out
    }
    return node
  }
  return walk(primary, others)
}

function sameTypes(a = [], b = []) {
  return a.length === b.length && a.every((s, i) => s._type === b[i]._type)
}

function buildMergedSections(primaryDoc, primaryLang, docsByLang) {
  const report = {matched: 0, dropped: [], placeholderOnly: []}
  const sections = (primaryDoc.sections || []).map((section, i) => {
    const peers = {[primaryLang]: section}
    for (const [lang, d] of Object.entries(docsByLang)) {
      if (lang === primaryLang) continue
      const byKey = (d.sections || []).find((s) => s._key === section._key)
      const sameShape = sameTypes(primaryDoc.sections, d.sections)
      const match = byKey || (sameShape ? d.sections[i] : null)
      if (match && match._type === section._type) peers[lang] = match
    }
    if (Object.keys(peers).length > 1) report.matched++
    return localizeNode(section, peers, section._type)
  })
  for (const [lang, d] of Object.entries(docsByLang)) {
    if (lang === primaryLang) continue
    const used = new Set(primaryDoc.sections.map((s) => s._key))
    const sameShape = sameTypes(primaryDoc.sections, d.sections)
    const lost = (d.sections || []).filter((s, i) => !(used.has(s._key) || sameShape))
    if (lost.length) report.dropped.push(`${lang}: ${lost.length} sectie(s) die niet bij de hoofdversie passen (${lost.map((s) => s._type).join(', ')})`)
  }
  return {sections, report}
}

;(async () => {
  if (DATASET === 'production' && APPLY && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('Productie vereist CONFIRM_PRODUCTION=ja')

  const all = await client.fetch(`*[_type == "page"]`)
  // Pagina's die al in het nieuwe formaat staan (slugs) worden niet aangeraakt.
  const pages = all.filter((p) => !p._id.startsWith('drafts.') && !p.slugs)
  const draftDocs = all.filter((p) => p._id.startsWith('drafts.') && !p.slugs)
  const draftOf = (id) => draftDocs.find((d) => d._id === 'drafts.' + id)
  // Een concept van een bestaand gepubliceerd document dat anders is dan de gepubliceerde versie bevat onopgeslagen werk en wordt omgezet.
  // Concepten zonder gepubliceerde versie zijn kopieën van de taalplugin en worden verwijderd (de inhoud staat in de back-up).
  const strip = (d) => JSON.stringify({...d, _id: 0, _rev: 0, _updatedAt: 0, _createdAt: 0})
  const realDraft = (id) => {
    const d = draftOf(id), pub = byId[id]
    return d && pub && strip(d) !== strip(pub) ? d : null
  }
  const byId = Object.fromEntries(pages.map((p) => [p._id, p]))
  const metas = await client.fetch(`*[_type == "translation.metadata" && schemaTypes[0] == "page"]{_id, "refs": translations[]{_key, "ref": value._ref}}`)
  const claimed = new Set()
  let deleteIds = []
  const superseded = []
  const families = []

  // 1. Gekoppelde vertalingen (translation.metadata)
  const newFormatIds = new Set(all.filter((p) => p.slugs).map((p) => p._id))
  for (const m of metas) {
    // Hoort bij een pagina die al in het nieuwe formaat staat: de oude taalversies worden dan overbodig (die pagina bevat alle talen).
    if ((m.refs || []).some((r) => newFormatIds.has(r.ref))) {
      for (const r of m.refs) if (r.ref && byId[r.ref]) { claimed.add(r.ref); superseded.push(`${byId[r.ref].slug?.current} (${byId[r.ref].language || '-'}, ${r.ref.slice(0, 8)})`); deleteIds.push(r.ref) }
      deleteIds.push(m._id)
      continue
    }
    const members = {}
    for (const r of m.refs || []) if (r.ref && byId[r.ref]) members[r._key] = byId[r.ref]
    if (Object.keys(members).length === 0) continue
    Object.values(members).forEach((d) => claimed.add(d._id))
    families.push({members, metaIds: [m._id], note: 'gekoppeld'})
  }
  // 2. Losse paren (zie PAIRS)
  for (const pair of PAIRS) {
    const a = pages.find((p) => p.slug?.current === pair.keep.slug && !claimed.has(p._id))
    const b = pages.find((p) => p.slug?.current === pair.merge.slug && !claimed.has(p._id))
    if (a && b) {
      claimed.add(a._id); claimed.add(b._id)
      families.push({members: {[pair.keep.lang]: a, [pair.merge.lang]: b}, keepId: a._id, metaIds: [], note: 'paar'})
    }
  }
  // 3. Alles wat overblijft: losse pagina's zonder koppeling
  for (const p of pages) {
    if (claimed.has(p._id)) continue
    families.push({members: {[p.language || 'en']: p}, metaIds: [], note: 'enkel'})
  }

  const newDocs = [], log = []
  const convert = (fam) => {
    // Bepaal per document in welke taal-slot het hoort en of de tekst echt in die taal is geschreven.
    // (Sommige "Engelse" en "Duitse" documenten bevatten in werkelijkheid een kopie van een andere taal.)
    const entries = Object.entries(fam.members)
    const info = entries.map(([declared, doc]) => {
      const det = detectLanguage(doc)
      const single = entries.length === 1
      // Zonder duidelijke taal (korte pagina's) en zonder taalveld: Engels, de oorspronkelijke standaardtaal van de site.
      const slot = single ? (det.confident ? det.lang : doc.language || 'en') : declared
      const textOk = !det.confident || det.lang === slot
      return {declared, doc, slot, textOk, det}
    })
    const slotTaken = {}
    for (const m of info) if (m.textOk && !slotTaken[m.slot]) slotTaken[m.slot] = m
    const primaryInfo = slotTaken.nl || info.find((m) => m.textOk) || info[0]
    const keepId = fam.keepId || primaryInfo.doc._id
    const textDocs = {}
    for (const [slot, m] of Object.entries(slotTaken)) textDocs[slot] = m.doc
    const {sections, report} = buildMergedSections(primaryInfo.doc, primaryInfo.slot, textDocs)

    const title = {_type: 'localizedString'}
    const slugs = {_type: 'localizedSlug'}
    const seo = {seoTitle: {_type: 'localizedString'}, seoDescription: {_type: 'localizedText'}, focusKeyword: {_type: 'localizedString'}}
    for (const m of info) {
      const d = m.doc
      if (d.title && !title[m.slot]) title[m.slot] = d.title
      if (d.slug?.current && !slugs[m.slot]) slugs[m.slot] = {_type: 'slug', current: d.slug.current}
      if (m.textOk) {
        if (d.seoTitle) seo.seoTitle[m.slot] = d.seoTitle
        if (d.seoDescription) seo.seoDescription[m.slot] = d.seoDescription
        if (d.focusKeyword) seo.focusKeyword[m.slot] = d.focusKeyword
      }
    }
    // Ontbrekende adressen: gelijk aan het adres van de hoofdversie (kan later per taal worden aangepast).
    for (const l of LANGS) if (!slugs[l]) slugs[l] = {_type: 'slug', current: primaryInfo.doc.slug?.current || ''}

    const doc = {_id: keepId, _type: 'page', title, slugs, sections}
    for (const [k, v] of Object.entries(seo)) if (Object.keys(v).length > 1) doc[k] = v
    return {doc, keepId, info, primaryInfo, report, fam}
  }

  const logEntry = ({doc, keepId, info, primaryInfo, report, fam}, extra = {}) => ({
    slug: doc.slugs.nl?.current, kept: keepId, note: fam.note, ...extra,
    documenten: info.map((m) => `${m.doc.slug?.current} (gemeld: ${m.declared}, tekst: ${m.det.confident ? m.det.lang : 'onzeker'}) -> ${m.slot}${m.textOk ? '' : ' [tekst NIET overgenomen: komt niet overeen met de taal]'}`),
    hoofdversie: primaryInfo.slot, secties: doc.sections.length, samengevoegd: report.matched, weggelaten: report.dropped,
  })

  const usedDraftIds = new Set()
  for (const fam of families) {
    const res = convert(fam)
    newDocs.push(res.doc)
    for (const m of res.info) if (m.doc._id !== res.keepId) deleteIds.push(m.doc._id)
    deleteIds.push(...fam.metaIds)
    log.push(logEntry(res))
    // Concepten met echte, nog niet gepubliceerde wijzigingen worden ook omgezet (als concept van het nieuwe document).
    const ids = Object.values(fam.members).map((d) => d._id)
    const real = ids.filter((id) => realDraft(id))
    if (real.length) {
      const members = Object.fromEntries(Object.entries(fam.members).map(([k, d]) => [k, realDraft(d._id) || d]))
      const dres = convert({...fam, members, keepId: res.keepId})
      newDocs.push({...dres.doc, _id: 'drafts.' + res.keepId})
      log.push(logEntry(dres, {CONCEPT: `onopgeslagen wijzigingen uit concept(en) ${real.map((i) => 'drafts.' + i.slice(0, 8)).join(', ')}`}))
      real.forEach((id) => usedDraftIds.add('drafts.' + id))
    }
  }
  log.push({vervangen_door_nieuwe_pagina_en_verwijderd: superseded})
  // Alle oude concepten (oud formaat) worden verwijderd; de echte zijn hierboven omgezet, de rest is verouderd en staat in de back-up.
  const staleDrafts = draftDocs.map((d) => d._id)
  deleteIds.push(...staleDrafts)
  log.push({verouderde_concepten_verwijderd: draftDocs.filter((d) => !usedDraftIds.has(d._id)).map((d) => `${d._id.slice(0, 15)} (${d.slug?.current}, ${d.language || '-'}, ${d._updatedAt.slice(0, 10)})`), omgezet_concepten: [...usedDraftIds]})

  deleteIds = [...new Set(deleteIds)].filter((id) => !newDocs.some((d) => d._id === id))
  const out = path.join(__dirname, 'out'); fs.mkdirSync(out, {recursive: true})
  fs.writeFileSync(path.join(out, `nieuwe-paginas-${DATASET}.json`), JSON.stringify(newDocs, null, 2))
  fs.writeFileSync(path.join(out, `te-verwijderen-${DATASET}.json`), JSON.stringify(deleteIds, null, 2))
  console.log(JSON.stringify(log, null, 1))
  console.log(`\n${newDocs.length} pagina's worden gemaakt/vervangen, ${deleteIds.length} documenten worden verwijderd. (${APPLY ? 'UITVOEREN' : 'DROOGDRAAIEN, niets geschreven'}) op dataset "${DATASET}"`)

  if (!APPLY) return
  let tx = client.transaction()
  for (const d of newDocs) tx = tx.createOrReplace(d)
  for (const id of deleteIds) tx = tx.delete(id)
  const res = await tx.commit()
  console.log('Klaar:', res.transactionId)
})().catch((e) => { console.error(e.message); process.exit(1) })
