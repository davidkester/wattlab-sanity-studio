import React, {useEffect, useState} from 'react'
import {useClient} from 'sanity'
import {useRouter} from 'sanity/router'
import {Card, Stack, Text, Flex, Box, Badge, Spinner, Button} from '@sanity/ui'
import {CheckmarkCircleIcon, WarningOutlineIcon} from '@sanity/icons'
import {LANGUAGES} from '../schemaTypes/lib/localized'
import {findMissingTranslations, countMissing} from '../lib/missingTranslations'

type PageRow = {id: string; title: string; missing: number}
type ArticleRow = {id: string; type: string; title: string; language?: string; missing: string[]}

/** Overzicht "Vertalingen controleren": welke pagina's en nieuwsartikelen missen nog een taal. */
export function TranslationOverview() {
  const client = useClient({apiVersion: '2025-08-22'})
  const router = useRouter()
  const [pages, setPages] = useState<PageRow[] | null>(null)
  const [articles, setArticles] = useState<ArticleRow[] | null>(null)

  useEffect(() => {
    let alive = true
    ;(async () => {
      const docs = await client.fetch<Record<string, unknown>[]>(`*[_type == "page"]`)
      // Concept (drafts.) wint van de gepubliceerde versie.
      const byBase = new Map<string, Record<string, unknown>>()
      for (const d of docs) {
        const id = String(d._id)
        const base = id.replace(/^drafts\./, '')
        if (!byBase.has(base) || id.startsWith('drafts.')) byBase.set(base, d)
      }
      const rows: PageRow[] = [...byBase.entries()].map(([base, d]) => ({
        id: base,
        title: (d.title as {nl?: string} | undefined)?.nl || '(Zonder titel)',
        missing: countMissing(findMissingTranslations(d)),
      }))
      rows.sort((a, b) => b.missing - a.missing || a.title.localeCompare(b.title))

      const posts = await client.fetch<
        {_id: string; _type: string; title?: string; language?: string; langs?: (string | null)[]}[]
      >(`*[_type in ["post","press-release","jobPost"] && !(_id in path("drafts.**")) && coalesce(visible, true) == true]{
          _id, _type, title, language,
          "langs": *[_type == "translation.metadata" && references(^._id)][0].translations[].value->language
        }`)
      const art: ArticleRow[] = posts
        .map((p) => {
          const have = new Set((p.langs ?? []).filter(Boolean) as string[])
          if (p.language) have.add(p.language)
          return {
            id: p._id,
            type: p._type,
            title: p.title ?? '(Zonder titel)',
            language: p.language,
            missing: LANGUAGES.filter((l) => !have.has(l.id)).map((l) => l.title),
          }
        })
        .filter((a) => a.missing.length > 0)
      if (alive) {
        setPages(rows)
        setArticles(art)
      }
    })()
    return () => {
      alive = false
    }
  }, [client])

  if (!pages || !articles) {
    return (
      <Flex padding={5} justify="center">
        <Spinner />
      </Flex>
    )
  }

  const open = (id: string, type: string) => router.navigateIntent('edit', {id, type})
  const incomplete = pages.filter((p) => p.missing > 0)

  return (
    <Box padding={4}>
      <Stack space={5}>
        <Stack space={3}>
          <Text size={3} weight="semibold">Vertalingen controleren</Text>
          <Text size={1} muted>
            Alle teksten op een pagina moeten in {LANGUAGES.map((l) => l.title).join(', ')} zijn ingevuld. Hier zie je wat er nog ontbreekt.
          </Text>
        </Stack>

        <Stack space={3}>
          <Flex align="center" gap={2}>
            {incomplete.length === 0 ? <CheckmarkCircleIcon /> : <WarningOutlineIcon />}
            <Text weight="semibold">
              Pagina&rsquo;s {incomplete.length === 0 ? '— alles compleet' : `— ${incomplete.length} onvolledig`}
            </Text>
          </Flex>
          {pages.map((p) => (
            <Card key={p.id} padding={3} radius={2} border tone={p.missing > 0 ? 'caution' : 'default'}>
              <Flex align="center" justify="space-between" gap={3}>
                <Text size={1}>{p.title}</Text>
                <Flex align="center" gap={3}>
                  {p.missing > 0 ? (
                    <Badge tone="critical" fontSize={0}>{p.missing} ontbreekt</Badge>
                  ) : (
                    <Badge tone="positive" fontSize={0}>Compleet</Badge>
                  )}
                  <Button text="Openen" mode="ghost" fontSize={1} padding={2} onClick={() => open(p.id, 'page')} />
                </Flex>
              </Flex>
            </Card>
          ))}
        </Stack>

        <Stack space={3}>
          <Flex align="center" gap={2}>
            {articles.length === 0 ? <CheckmarkCircleIcon /> : <WarningOutlineIcon />}
            <Text weight="semibold">
              Nieuwsartikelen {articles.length === 0 ? '— overal een vertaling' : `— ${articles.length} zonder volledige vertaling`}
            </Text>
          </Flex>
          {articles.map((a) => (
            <Card key={a.id} padding={3} radius={2} border tone="caution">
              <Flex align="center" justify="space-between" gap={3}>
                <Text size={1}>{a.title}</Text>
                <Flex align="center" gap={3}>
                  <Flex gap={1}>
                    {a.missing.map((m) => (
                      <Badge key={m} tone="critical" fontSize={0}>{m}</Badge>
                    ))}
                  </Flex>
                  <Button text="Openen" mode="ghost" fontSize={1} padding={2} onClick={() => open(a.id, a.type)} />
                </Flex>
              </Flex>
            </Card>
          ))}
        </Stack>
      </Stack>
    </Box>
  )
}
