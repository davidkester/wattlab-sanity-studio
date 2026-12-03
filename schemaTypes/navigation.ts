import { defineType, defineField } from 'sanity'

const navItemBase = [
    defineField({
        name: 'label',
        title: 'Label in navbar',
        type: 'localizedString',
        validation: (r) => r.required(),
    }),
    defineField({
        name: 'pageRef',
        title: 'Pagina',
        type: 'reference',
        to: [{ type: 'page' }],
        description: 'Kies een pagina — de URL wordt automatisch via de slug bepaald.',
    }),
    defineField({
        name: 'customUrl',
        title: 'Aangepaste URL',
        type: 'string',
        description: 'Gebruik dit voor externe links of ankers zoals "#ContactForm". Laat leeg als je een pagina hebt gekozen.',
    }),
    defineField({
        name: 'openInNewTab',
        title: 'Openen in nieuw tabblad',
        type: 'boolean',
        initialValue: false,
    }),
]

export const navigation = defineType({
    name: 'navigation',
    title: 'Navigatie',
    type: 'document',
    // Prevent creating more than one navigation document via the Studio UI
    // @ts-expect-error -- de Sanity-typen kennen deze (werkende) optie niet meer
    __experimental_actions: ['update', 'publish'],
    fields: [
        defineField({
            name: 'items',
            title: 'Navigatie-items',
            type: 'array',
            of: [
                {
                    type: 'object',
                    name: 'navItem',
                    title: 'Nav-item',
                    fields: [
                        ...navItemBase,
                        defineField({
                            name: 'children',
                            title: 'Dropdown-items',
                            description: 'Voeg items toe om dit item als dropdown te tonen. Laat leeg voor een directe link.',
                            type: 'array',
                            of: [
                                {
                                    type: 'object',
                                    name: 'navChild',
                                    title: 'Dropdown-item',
                                    fields: navItemBase,
                                    preview: { select: { title: 'label.nl', subtitle: 'customUrl' } },
                                },
                            ],
                        }),
                    ],
                    preview: {
                        select: { title: 'label.nl', subtitle: 'customUrl' },
                        prepare({ title, subtitle }) {
                            return { title, subtitle: subtitle ?? '(paginareferentie)' }
                        },
                    },
                },
            ],
        }),
    ],
    preview: {
        prepare: () => ({ title: 'Navigatie' }),
    },
})
