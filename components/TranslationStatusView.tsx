import React from 'react'
import {Card, Stack, Text, Flex, Box, Badge} from '@sanity/ui'
import {CheckmarkCircleIcon, WarningOutlineIcon} from '@sanity/icons'
import type {UserViewComponent} from 'sanity/structure'
import {findMissingTranslations} from '../lib/missingTranslations'

/** Tabblad "Vertalingen" bij een pagina: toont welke teksten nog niet in alle talen zijn ingevuld. */
export const TranslationStatusView: UserViewComponent = ({document}) => {
  const doc = (document.displayed ?? null) as Record<string, unknown> | null
  const items = findMissingTranslations(doc)

  if (items.length === 0) {
    return (
      <Box padding={4}>
        <Card padding={4} radius={2} tone="positive" border>
          <Flex align="center" gap={3}>
            <CheckmarkCircleIcon />
            <Stack space={2}>
              <Text weight="semibold">Alle vertalingen zijn compleet</Text>
              <Text size={1} muted>
                Elke tekst op deze pagina is ingevuld in het Nederlands, Engels en Duits.
              </Text>
            </Stack>
          </Flex>
        </Card>
      </Box>
    )
  }

  return (
    <Box padding={4}>
      <Stack space={4}>
        <Card padding={4} radius={2} tone="caution" border>
          <Flex align="center" gap={3}>
            <WarningOutlineIcon />
            <Stack space={2}>
              <Text weight="semibold">{items.length} teksten missen nog een vertaling</Text>
              <Text size={1} muted>
                Publiceren kan pas als alles in alle talen is ingevuld. Ga naar het tabblad ‘Bewerken’ en vul de genoemde talen in.
              </Text>
            </Stack>
          </Flex>
        </Card>
        <Stack space={2}>
          {items.map((item, i) => (
            <Card key={i} padding={3} radius={2} border>
              <Flex align="center" justify="space-between" gap={3}>
                <Text size={1}>{item.label}</Text>
                <Flex gap={1}>
                  {item.missing.map((m) => (
                    <Badge key={m} tone="critical" fontSize={0}>
                      {m}
                    </Badge>
                  ))}
                </Flex>
              </Flex>
            </Card>
          ))}
        </Stack>
      </Stack>
    </Box>
  )
}
