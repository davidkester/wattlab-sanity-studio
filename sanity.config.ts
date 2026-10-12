// sanity/sanity.config.ts
import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
import { documentInternationalization } from '@sanity/document-internationalization'
import { schemaTypes } from './schemaTypes'
import { structure } from './structure'

export default defineConfig({
    name: 'default',
    title: 'Wattlab website',

    projectId: 'fq3bkk1h',
    dataset: 'production',

    plugins: [
        structureTool({ structure }),
        visionTool(),
        documentInternationalization({
            supportedLanguages: [
                { id: 'nl', title: 'Nederlands' },
                { id: 'en', title: 'English' },
                { id: 'de', title: 'Deutsch' },
            ],
            schemaTypes: [
                'post',
                'press-release',
                'externalPublication',
                'page',
            ],
        }),
    ],

    schema: {
        types: schemaTypes,
    },
})