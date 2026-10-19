import {LANGUAGES} from '../schemaTypes/lib/localized'

// Zoekt in een pagina-document alle teksten die in een of meer talen nog ontbreken.
// Wordt gebruikt door het tabblad "Vertalingen" bij een pagina en door het overzicht "Vertalingen controleren".

export type MissingItem = {
  /** Leesbaar pad, bijv. "Sectie 3 (Hero) › title". */
  label: string
  /** Welke talen ontbreken, bijv. ['English', 'Deutsch']. */
  missing: string[]
}

const SECTION_NAMES: Record<string, string> = {
  heroSection: 'Hero',
  splitHeroSection: 'Split Hero',
  vacancySection: 'Vacature',
  vacanciesListSection: 'Vacaturelijst',
  cardsSection: 'Cards',
  faqSection: 'FAQ',
  newsSection: 'Nieuws',
  videoHeroSection: 'Video Hero',
  resultsBlockSection: 'Resultaten',
  statsBlockSection: 'Stats Block',
  videoSection: 'Video',
  appShowcaseSection: 'App Showcase',
  statementSection: 'Statement',
  featureCardsSection: 'Feature Cards',
  specsTableSection: 'Specs Table',
  regulationImpactBlockSection: 'Regulation Impact',
  stepsTimelineSection: 'Steps Timeline',
  productsSection: 'Products',
  projectCasesSection: 'Projecten',
  serviceListSection: 'Diensten',
}

const isLocalized = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && ['localizedString', 'localizedText'].includes((v as {_type?: string})._type ?? '')

const hasText = (v: unknown) => typeof v === 'string' && v.trim().length > 0

export function findMissingTranslations(doc: Record<string, unknown> | null | undefined): MissingItem[] {
  const out: MissingItem[] = []
  if (!doc) return out

  const check = (value: Record<string, unknown>, label: string) => {
    const filled = LANGUAGES.filter((l) => hasText(value[l.id]))
    // Helemaal leeg = optioneel veld dat niet gebruikt wordt: geen melding.
    if (filled.length === 0 || filled.length === LANGUAGES.length) return
    out.push({label, missing: LANGUAGES.filter((l) => !hasText(value[l.id])).map((l) => l.title)})
  }

  const walk = (value: unknown, label: string) => {
    if (Array.isArray(value)) {
      value.forEach((v, i) => walk(v, `${label}${(v as {_type?: string})?._type ? '' : ` ${i + 1}`}`))
      return
    }
    if (!value || typeof value !== 'object') return
    if (isLocalized(value)) {
      check(value, label)
      return
    }
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (k.startsWith('_')) continue
      walk(v, label ? `${label} › ${k}` : k)
    }
  }

  // Titel, SEO en adressen
  const title = doc.title
  if (isLocalized(title)) {
    const empty = LANGUAGES.filter((l) => !hasText(title[l.id]))
    if (empty.length) out.push({label: 'Paginatitel', missing: empty.map((l) => l.title)})
  } else {
    out.push({label: 'Paginatitel', missing: LANGUAGES.map((l) => l.title)})
  }
  const slugs = (doc.slugs ?? {}) as Record<string, {current?: string} | undefined>
  const noSlug = LANGUAGES.filter((l) => !slugs[l.id]?.current)
  if (noSlug.length) out.push({label: 'Adres (URL)', missing: noSlug.map((l) => l.title)})
  for (const key of ['seoTitle', 'seoDescription', 'focusKeyword']) {
    const v = doc[key]
    if (isLocalized(v)) check(v, key === 'seoTitle' ? 'SEO-titel' : key === 'seoDescription' ? 'Meta-omschrijving' : 'Focus-zoekwoord')
  }

  // Secties
  const sections = (doc.sections ?? []) as Array<Record<string, unknown>>
  sections.forEach((section, i) => {
    const name = SECTION_NAMES[String(section._type)] ?? String(section._type)
    walk(section, `Sectie ${i + 1} (${name})`)
  })
  return out
}

/** Verplichte tekstvelden die helemaal leeg zijn (alle talen) vangt de Studio zelf op met "required"; hier tellen alleen halve vertalingen. */
export const countMissing = (items: MissingItem[]) => items.reduce((n, i) => n + i.missing.length, 0)
