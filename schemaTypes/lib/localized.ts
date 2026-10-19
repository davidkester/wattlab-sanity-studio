import { defineType, defineField } from 'sanity'
import { slugIsUniqueForLanguage } from './slugIsUnique'

// Alle talen van de website. Voeg je hier een taal toe, dan krijgt elk tekstveld in de Studio er een invulveld bij
// (en wordt die taal verplicht). Vergeet dan ook niet de taal in de website (i18n/routing.ts) toe te voegen.
export const LANGUAGES = [
    { id: 'nl', title: 'Nederlands' },
    { id: 'en', title: 'English' },
    { id: 'de', title: 'Deutsch' },
] as const

type LocalizedValue = Record<string, string | undefined> | undefined

const filled = (value: LocalizedValue) => LANGUAGES.filter((l) => value?.[l.id]?.trim())

// Alles of niets: is een van de talen ingevuld, dan moeten alle talen ingevuld zijn.
// (Is het veld verplicht, dan staat daarnaast `validation: (r) => r.required()` bij het veld zelf.)
const allOrNone = (value: LocalizedValue) => {
    const done = filled(value)
    if (done.length === 0 || done.length === LANGUAGES.length) return true
    const missing = LANGUAGES.filter((l) => !value?.[l.id]?.trim()).map((l) => l.title)
    return `Nog invullen: ${missing.join(' en ')}`
}

const languageFields = (type: 'string' | 'text') =>
    LANGUAGES.map((l) =>
        defineField({
            name: l.id,
            title: l.title,
            type,
            ...(type === 'text' ? { rows: 3 } : {}),
            validation: (rule) =>
                rule.custom((value, context) => {
                    const parent = context.parent as LocalizedValue
                    return filled(parent).length > 0 && !value?.trim() ? `${l.title} ontbreekt` : true
                }),
        })
    )

/** Korte tekst in alle talen (kop, label, knoptekst). */
export const localizedString = defineType({
    name: 'localizedString',
    title: 'Tekst in alle talen',
    type: 'object',
    fields: languageFields('string'),
    validation: (rule) => rule.custom((value) => allOrNone(value as LocalizedValue)),
})

/** Langere tekst in alle talen (beschrijving, alinea). */
export const localizedText = defineType({
    name: 'localizedText',
    title: 'Tekst in alle talen',
    type: 'object',
    fields: languageFields('text'),
    validation: (rule) => rule.custom((value) => allOrNone(value as LocalizedValue)),
})

/** Het adres (de slug) van een pagina in elke taal, bijvoorbeeld /westack-accu-binnenvaart en /westack-battery-inland-shipping. */
export const localizedSlug = defineType({
    name: 'localizedSlug',
    title: 'Adres per taal',
    type: 'object',
    fields: LANGUAGES.map((l) =>
        defineField({
            name: l.id,
            title: l.title,
            type: 'slug',
            options: {
                source: (doc) => (doc as { title?: Record<string, string> }).title?.[l.id] ?? '',
                maxLength: 96,
                isUnique: slugIsUniqueForLanguage(l.id),
            },
            validation: (rule) => rule.required().error(`Adres in het ${l.title} ontbreekt`),
        })
    ),
})
