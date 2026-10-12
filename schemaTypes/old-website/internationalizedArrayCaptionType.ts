import { defineType, defineField } from 'sanity'

// Array of localized caption objects: [{locale:'en', value:{caption, altText}}, ...]
export const internationalizedArrayCaptionType = defineType({
    name: 'internationalizedArrayCaptionType',
    title: 'Caption (i18n)',
    type: 'array',
    of: [
        defineField({
            name: 'captionTypeLocalized',
            title: 'Localized Caption',
            type: 'object',
            fields: [
                defineField({
                    name: 'locale',
                    type: 'string',
                    title: 'Locale',
                    description: 'e.g. en, nl',
                    validation: (Rule) => Rule.required(),
                }),
                defineField({
                    name: 'value',
                    type: 'captionType', // <-- assumes you have captionType defined somewhere
                    title: 'Value',
                }),
            ],
        }),
    ],
})
