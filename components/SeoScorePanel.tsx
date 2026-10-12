import React from 'react'
import {useFormValue} from 'sanity'
import {Card, Stack, Text, Flex, Box} from '@sanity/ui'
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
  const title = useFormValue(['title']) as string | undefined
  const seoTitle = useFormValue(['seoTitle']) as string | undefined
  const seoDescription = useFormValue(['seoDescription']) as string | undefined
  const focusKeyword = useFormValue(['focusKeyword']) as string | undefined
  const slugCurrent = useFormValue(['slug', 'current']) as string | undefined
  const sections = useFormValue(['sections'])
  const body = useFormValue(['body'])

  const contentText =
    docType === 'page' ? extractTextFromSections(sections) : extractTextFromPortableText(body)

  const {score, checks} = computeSeoScore({
    title,
    seoTitle,
    seoDescription,
    focusKeyword,
    slug: slugCurrent,
    contentText,
  })

  return (
    <Card padding={3} radius={2} shadow={1} tone="transparent" border>
      <Stack space={3}>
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
