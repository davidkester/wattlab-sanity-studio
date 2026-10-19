// sanity/sanity.config.ts
import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { defaultDocumentNode } from './defaultDocumentNode'
import { visionTool } from '@sanity/vision'
import { documentInternationalization } from '@sanity/document-internationalization'
import { schemaTypes } from './schemaTypes'
import { structure } from './structure'

export default defineConfig({
    name: 'default',
    title: 'Wattlab website',

    projectId: 'fq3bkk1h',
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',

    plugins: [
        structureTool({ structure, defaultDocumentNode }),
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
                'jobPost',
            ],
        }),
    ],

    schema: {
        types: schemaTypes,
    },
})