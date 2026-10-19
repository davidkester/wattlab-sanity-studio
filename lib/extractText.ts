// Pulls plain, human-readable text out of the two content shapes we have:
// Portable Text (post/press-release `body`) and the heterogeneous `sections`
// array (generic `page` documents). Used by the SEO score panel to check
// whether a focus keyword actually appears in the visible content.

const NON_CONTENT_KEYS = new Set([
  '_key',
  '_type',
  '_ref',
  '_id',
  'href',
  'ctaHref',
  'buttonHref',
  'primaryCtaHref',
  'secondaryCtaHref',
  'url',
  'slug',
  'current',
  'color',
  'bgColor',
  'ctaColor',
  'primaryCtaColor',
  'secondaryCtaColor',
  'variant',
  'iconName',
  'roundedClass',
  'heightClass',
  'imageAlt',
  'imageUrl',
  'openInNewTab',
  'anchorId',
  'language',
])

export function extractTextFromSections(sections: unknown, lang?: string): string {
  const chunks: string[] = []

  function walk(value: unknown, key?: string): void {
    if (value == null) return
    if (typeof value === 'string') {
      if (!key || !NON_CONTENT_KEYS.has(key)) chunks.push(value)
      return
    }
    if (Array.isArray(value)) {
      value.forEach((v) => walk(v))
      return
    }
    if (typeof value === 'object') {
      // Tekst in alle talen: alleen de gekozen taal meetellen.
      const obj = value as Record<string, unknown>
      if (lang && (obj._type === 'localizedString' || obj._type === 'localizedText')) {
        const text = obj[lang]
        if (typeof text === 'string') chunks.push(text)
        return
      }
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        walk(v, k)
      }
    }
  }

  walk(sections)
  return chunks.join(' ')
}

type PortableTextBlock = {
  _type?: string
  children?: {text?: string}[]
}

export function extractTextFromPortableText(body: unknown): string {
  if (!Array.isArray(body)) return ''
  return (body as PortableTextBlock[])
    .filter((block) => block?._type === 'block')
    .map((block) => (block.children ?? []).map((span) => span.text ?? '').join(''))
    .join(' ')
}
