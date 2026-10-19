import React from 'react'
import {useFormValue} from 'sanity'
import {Card, Stack, Text, Flex, Box, Button} from '@sanity/ui'
import {LANGUAGES} from '../schemaTypes/lib/localized'
import {CheckmarkCircleIcon, WarningOutlineIcon, ErrorOutlineIcon} from '@sanity/icons'
import {computeSeoScore, type SeoCheckStatus} from '../lib/seoScore'
import {extractTextFromPortableText, extractTextFromSections} from '../lib/extractText'

const STATUS_COLOR: Record<SeoCheckStatus, string> = {
  pass: 'var(--card-badge-positive-icon-color, #2A9D5C)',
  warn: 'var(--card-badge-caution-icon-color, #D6A100)',
  fail: 'var(--card-badge-critical-icon-color, #D33A3A)',
}

function StatusIcon({status}: {status: SeoCheckStatus}) {
  const style = {color: STATUS_COLOR[status]}
  if (status === 'pass') return <CheckmarkCircleIcon style={style} />
  if (status === 'warn') return <WarningOutlineIcon style={style} />
  return <ErrorOutlineIcon style={style} />
}

function scoreColor(score: number): string {
  if (score >= 80) return STATUS_COLOR.pass
  if (score >= 50) return STATUS_COLOR.warn
  return STATUS_COLOR.fail
}

function scoreLabel(score: number): string {
  if (score >= 80) return 'Goed'
  if (score >= 50) return 'Kan beter'
  return 'Zwak'
}

/**
 * Live, read-only SEO analysis panel. Doesn't store anything — it reads
 * sibling fields from the document being edited and scores them on the fly.
 * Attach via a schema field's `components.field` (see page.ts / postType.ts).
 */
export function SeoScorePanel() {
  const docType = useFormValue(['_type']) as string | undefined
  const titleRaw = useFormValue(['title'])
  const seoTitleRaw = useFormValue(['seoTitle'])
  const seoDescriptionRaw = useFormValue(['seoDescription'])
  const focusKeywordRaw = useFormValue(['focusKeyword'])
  const slugCurrent = useFormValue(['slug', 'current']) as string | undefined
  const slugsRaw = useFormValue(['slugs'])
  const sections = useFormValue(['sections'])
  const body = useFormValue(['body'])

  // Pagina's hebben hun teksten in alle talen: de score wordt per taal berekend, de taal kies je hier.
  const isPage = docType === 'page'
  const [lang, setLang] = React.useState<string>(LANGUAGES[0].id)
  const pick = (v: unknown): string | undefined =>
    isPage ? ((v as Record<string, string> | undefined)?.[lang] ?? undefined) : (v as string | undefined)

  const title = pick(titleRaw)
  const seoTitle = pick(seoTitleRaw)
  const seoDescription = pick(seoDescriptionRaw)
  const focusKeyword = pick(focusKeywordRaw)
  const slug = isPage
    ? ((slugsRaw as Record<string, {current?: string}> | undefined)?.[lang]?.current ?? undefined)
    : slugCurrent

  const contentText = isPage
    ? extractTextFromSections(sections, lang)
    : extractTextFromPortableText(body)

  const {score, checks} = computeSeoScore({
    title,
    seoTitle,
    seoDescription,
    focusKeyword,
    slug,
    contentText,
  })

  return (
    <Card padding={3} radius={2} shadow={1} tone="transparent" border>
      <Stack space={3}>
        {isPage && (
          <Flex gap={2}>
            {LANGUAGES.map((l) => (
              <Button
                key={l.id}
                text={l.title}
                mode={lang === l.id ? 'default' : 'ghost'}
                tone={lang === l.id ? 'primary' : 'default'}
                fontSize={1}
                padding={2}
                onClick={() => setLang(l.id)}
              />
            ))}
          </Flex>
        )}
        <Flex align="center" justify="space-between">
          <Text size={1} weight="semibold">
            SEO-score
          </Text>
          <Flex align="center" gap={2}>
            <Text size={4} weight="bold" style={{color: scoreColor(score)}}>
              {score}
            </Text>
            <Text size={1} muted>
              / 100 — {scoreLabel(score)}
            </Text>
          </Flex>
        </Flex>

        <Stack space={2}>
          {checks.map((c) => (
            <Flex key={c.id} align="flex-start" gap={2}>
              <Box paddingTop={1}>
                <StatusIcon status={c.status} />
              </Box>
              <Stack space={1} flex={1}>
                <Text size={1} weight="medium">
                  {c.label}
                </Text>
                <Text size={1} muted>
                  {c.message}
                </Text>
              </Stack>
            </Flex>
          ))}
        </Stack>
      </Stack>
    </Card>
  )
}
