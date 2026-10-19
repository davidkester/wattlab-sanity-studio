// Projecten-pagina: de vier losse tekstblokken worden één sectie "Projecten (cases)" met samenvatting, gegevens en
// technische details per project; de pagina krijgt ook een eigen titel en omschrijving (SEO).
// Gebruik: DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/projecten-cases.js --with-user-token
const fs = require('fs')
const crypto = require('crypto')
const { getCliClient } = require('sanity/cli')
const key = () => crypto.randomBytes(6).toString('hex')
const LANGS = ['nl', 'en', 'de']
const L = (nl, en, de, type = 'localizedString') => ({ _type: type, nl, en, de })

// Splitst een beschrijving in: eerste zin (samenvatting), lopende uitleg en het blok "Label: waarde" onderaan.
function parse(text) {
  const parts = String(text || '').split(/\n\s*\n/)
  const last = parts[parts.length - 1]
  const lines = last.split('\n').filter(Boolean)
  const isFacts = lines.length >= 2 && lines.every((l) => /^[^:]{2,40}:\s*\S/.test(l))
  const factLines = isFacts ? lines : []
  const prose = (isFacts ? parts.slice(0, -1) : parts).join('\n\n').trim()
  const m = prose.match(/^(.+?[.!?])(\s+|$)/s)
  const summary = m ? m[1].trim() : prose
  const rest = m ? prose.slice(m[0].length).trim() : ''
  const facts = factLines.map((l) => { const i = l.indexOf(':'); return { label: l.slice(0, i).trim(), value: l.slice(i + 1).trim() } })
  return { summary, rest, facts }
}

;(async () => {
  const dataset = process.env.DATASET
  if (!dataset) throw new Error('Zet DATASET')
  if (dataset === 'production' && process.env.APPLY === '1' && process.env.CONFIRM_PRODUCTION !== 'ja') throw new Error('CONFIRM_PRODUCTION=ja nodig')
  const c = getCliClient({ apiVersion: '2025-08-22' }).withConfig({ dataset, useCdn: false, perspective: 'raw' })
  if (c.config().dataset !== dataset) throw new Error('Dataset komt niet overeen')
  const id = 'bb6b5971-0046-4784-b71a-806028b62c7f'
  const doc = await c.getDocument(id)
  if (!doc) throw new Error('Projecten-pagina niet gevonden')
  if ((doc.sections || []).some((s) => s._type === 'projectCasesSection')) throw new Error('Pagina heeft al een projecten-sectie')
  const hero = doc.sections.find((s) => s._type === 'heroSection')
  const splits = doc.sections.filter((s) => s._type === 'splitHeroSection')
  if (!hero || splits.length < 1) throw new Error('Verwachte secties ontbreken')

  const projects = splits.map((s) => {
    const per = Object.fromEntries(LANGS.map((l) => [l, parse(s.description?.[l])]))
    const n = Math.max(...LANGS.map((l) => per[l].facts.length))
    const facts = Array.from({ length: n }, (_, i) => ({
      _key: key(), _type: 'fact',
      label: L(...LANGS.map((l) => per[l].facts[i]?.label || per.nl.facts[i]?.label || '')),
      value: L(...LANGS.map((l) => per[l].facts[i]?.value || per.nl.facts[i]?.value || '')),
    }))
    // Zonnecapaciteit eerst, dan accucapaciteit, daarna de rest in oorspronkelijke volgorde.
    const rank = (f) => (/zonnecapaciteit/i.test(f.label.nl) ? 0 : /accucapaciteit/i.test(f.label.nl) ? 1 : 2)
    facts.sort((a, b) => rank(a) - rank(b))
    return {
      _key: key(), _type: 'project',
      name: L(...LANGS.map((l) => String(s.heading?.[l] || '').replace(/~/g, ''))),
      summary: L(...LANGS.map((l) => per[l].summary), 'localizedText'),
      sharedImage: s.sharedImage,
      facts,
      details: L(...LANGS.map((l) => per[l].rest), 'localizedText'),
    }
  })
  const cases = {
    _key: key(), _type: 'projectCasesSection', projects,
    ctaTitle: L('Een vergelijkbaar project voor jouw schip?', 'A similar project for your vessel?', 'Ein vergleichbares Projekt für Ihr Schiff?'),
    ctaLabel: L('Vraag een berekening aan', 'Request a calculation', 'Berechnung anfordern'),
    ctaHref: '#ContactForm',
  }
  const seo = {
    seoTitle: L('Projecten: zonne-energie op echte schepen', 'Projects: solar power on real vessels', 'Projekte: Solarenergie auf echten Schiffen'),
    seoDescription: L(
      'Vier schepen met het solarsysteem van Wattlab, van de MV Vertom Tula tot BRF Froan: gegevens, aanpak en technische details per project.',
      'Four vessels with Wattlab’s solar system, from MV Vertom Tula to BRF Froan: key figures, approach and technical details per project.',
      'Vier Schiffe mit dem Solarsystem von Wattlab, von der MV Vertom Tula bis zur BRF Froan: Eckdaten, Vorgehen und technische Details je Projekt.', 'localizedText'),
  }
  projects.forEach((p) => console.log(p.name.nl, '|', p.facts.length, 'gegevens |', p.facts.map((f) => f.label.nl + ': ' + f.value.nl).join(' ; '), '|', p.summary.nl.slice(0, 60)))
  const sections = [hero, cases]
  fs.writeFileSync('/Users/jochemlauret/Documents/Coding/Wattlab/backups/projecten-voor-cases.json', JSON.stringify(doc))
  if (process.env.APPLY === '1') {
    const r = await c.patch(id).set({ sections, ...seo }).commit()
    console.log('klaar', r._rev)
  } else console.log('droogloop')
})()
