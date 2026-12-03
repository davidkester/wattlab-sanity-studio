// Lightweight, rule-based SEO scoring — deliberately NOT a readability/NLP
// analyzer (those never work well for Dutch). Checks the handful of things
// that reliably matter: title/description length, focus-keyword usage, and
// slug hygiene. Pure function so it's easy to unit test and reuse.

export type SeoCheckStatus = 'pass' | 'warn' | 'fail'

export type SeoCheck = {
  id: string
  label: string
  status: SeoCheckStatus
  message: string
  points: number
  maxPoints: number
}

export type SeoScoreResult = {
  score: number // 0-100
  checks: SeoCheck[]
}

export type SeoScoreInput = {
  title: string | undefined
  seoTitle: string | undefined
  seoDescription: string | undefined
  focusKeyword: string | undefined
  slug: string | undefined
  /** Plain-text extract of the page/article's own content, for keyword matching. */
  contentText: string
}

const norm = (s: string | undefined) => (s ?? '').trim()
const lower = (s: string) => s.toLowerCase()
const includesWord = (haystack: string, needle: string) =>
  needle.length > 0 && lower(haystack).includes(lower(needle))

function check(
  id: string,
  label: string,
  status: SeoCheckStatus,
  message: string,
  points: number,
  maxPoints: number,
): SeoCheck {
  return {id, label, status, message, points, maxPoints}
}

export function computeSeoScore(input: SeoScoreInput): SeoScoreResult {
  const effectiveTitle = norm(input.seoTitle) || norm(input.title)
  const description = norm(input.seoDescription)
  const keyword = norm(input.focusKeyword)
  const slug = norm(input.slug)
  const content = norm(input.contentText)

  const checks: SeoCheck[] = []

  // 1. SEO title present + good length (20 pts)
  {
    const len = effectiveTitle.length
    if (!effectiveTitle) {
      checks.push(check('title', 'SEO-titel', 'fail', 'Geen titel ingevuld.', 0, 20))
    } else if (len < 30) {
      checks.push(
        check('title', 'SEO-titel', 'warn', `Titel is maar ${len} tekens — dat is aan de korte kant (streef naar 30-60).`, 10, 20),
      )
    } else if (len <= 60) {
      checks.push(check('title', 'SEO-titel', 'pass', `Goede lengte (${len} tekens).`, 20, 20))
    } else {
      checks.push(
        check('title', 'SEO-titel', 'warn', `Titel is ${len} tekens — Google kapt 'm waarschijnlijk af boven de 60.`, 10, 20),
      )
    }
  }

  // 2. Meta description present + good length (20 pts)
  {
    const len = description.length
    if (!description) {
      checks.push(check('description', 'Meta-omschrijving', 'fail', 'Geen meta-omschrijving ingevuld.', 0, 20))
    } else if (len < 120) {
      checks.push(
        check('description', 'Meta-omschrijving', 'warn', `Maar ${len} tekens — streef naar 120-156 voor een volledige snippet in Google.`, 10, 20),
      )
    } else if (len <= 156) {
      checks.push(check('description', 'Meta-omschrijving', 'pass', `Goede lengte (${len} tekens).`, 20, 20))
    } else {
      checks.push(
        check('description', 'Meta-omschrijving', 'warn', `${len} tekens — Google kapt 'm waarschijnlijk af boven de 156.`, 10, 20),
      )
    }
  }

  // 3-6. Focus keyword checks (5 + 3x15 = 50 pts)
  if (!keyword) {
    checks.push(
      check('keyword', 'Focus-zoekwoord', 'fail', 'Geen focus-zoekwoord ingevuld — vul er een in om de onderstaande checks te activeren.', 0, 5),
    )
    checks.push(check('keyword-title', 'Zoekwoord in titel', 'fail', 'Vul eerst een focus-zoekwoord in.', 0, 15))
    checks.push(check('keyword-description', 'Zoekwoord in omschrijving', 'fail', 'Vul eerst een focus-zoekwoord in.', 0, 15))
    checks.push(check('keyword-content', 'Zoekwoord in tekst', 'fail', 'Vul eerst een focus-zoekwoord in.', 0, 15))
  } else {
    checks.push(check('keyword', 'Focus-zoekwoord', 'pass', `"${keyword}"`, 5, 5))

    checks.push(
      includesWord(effectiveTitle, keyword)
        ? check('keyword-title', 'Zoekwoord in titel', 'pass', 'Komt voor in de titel.', 15, 15)
        : check('keyword-title', 'Zoekwoord in titel', 'warn', 'Komt niet voor in de titel.', 0, 15),
    )

    checks.push(
      includesWord(description, keyword)
        ? check('keyword-description', 'Zoekwoord in omschrijving', 'pass', 'Komt voor in de meta-omschrijving.', 15, 15)
        : check('keyword-description', 'Zoekwoord in omschrijving', 'warn', 'Komt niet voor in de meta-omschrijving.', 0, 15),
    )

    checks.push(
      includesWord(content, keyword)
        ? check('keyword-content', 'Zoekwoord in tekst', 'pass', 'Komt voor in de pagina-inhoud.', 15, 15)
        : check('keyword-content', 'Zoekwoord in tekst', 'warn', 'Komt niet voor in de zichtbare tekst van de pagina.', 0, 15),
    )
  }

  // 7. Slug hygiene (10 pts)
  {
    if (!slug) {
      checks.push(check('slug', 'URL (slug)', 'fail', 'Geen slug ingevuld.', 0, 10))
    } else if (slug.length > 75) {
      checks.push(check('slug', 'URL (slug)', 'warn', `Slug is ${slug.length} tekens — maak 'm korter.`, 5, 10))
    } else if (keyword && !includesWord(slug.replace(/-/g, ' '), keyword)) {
      checks.push(check('slug', 'URL (slug)', 'warn', 'Focus-zoekwoord komt niet voor in de URL.', 5, 10))
    } else {
      checks.push(check('slug', 'URL (slug)', 'pass', 'Ziet er goed uit.', 10, 10))
    }
  }

  const earned = checks.reduce((sum, c) => sum + c.points, 0)
  const max = checks.reduce((sum, c) => sum + c.maxPoints, 0)
  const score = max > 0 ? Math.round((earned / max) * 100) : 0

  return {score, checks}
}
