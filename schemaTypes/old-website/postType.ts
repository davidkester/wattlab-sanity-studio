import { defineType, defineField } from 'sanity'
import { slugIsUnique } from '../lib/slugIsUnique'
import { SeoScorePanel } from '../../components/SeoScorePanel'

export const postType = defineType({
  name: 'post',
  title: 'Blog Post',
  type: 'document',
  fields: [
    defineField({
      name: "language",
      type: "string",
      readOnly: true,
      hidden: true,
    }),
    defineField({
      name: 'title',
      type: 'string',
      description: 'Volledige artikeltitel. Gebruik het SEO-titelveld hieronder voor zoekmachines als de titel langer is dan 60 tekens.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'seoTitle',
      title: 'SEO-titel (optioneel)',
      type: 'string',
      description: 'Korte versie van de titel voor Google-zoekresultaten (max. 60 tekens inclusief " · Wattlab"-suffix). Laat leeg om de artikeltitel te gebruiken.',
      validation: (rule) => rule.max(60).warning('SEO-titels langer dan 60 tekens worden afgekapt in zoekresultaten.'),
    }),
    defineField({
      name: 'cardTitle',
      title: 'Kaarttitel (optioneel)',
      type: 'string',
      description: 'Korte titel voor de nieuwskaart op de homepage — moet in 2 regels passen (max. 60 tekens). Laat leeg om de artikeltitel te gebruiken.',
      validation: (rule) => rule.max(60).warning('Langer dan 60 tekens past mogelijk niet meer op 2 regels in de kaart.'),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      validation: (rule) => rule.required(),
      options: { source: 'title', isUnique: slugIsUnique },
    }),
    defineField({
      name: 'publishedAt',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'type',
      title: 'Type of Post',
      type: 'string',
      initialValue: 'post',
      options: {
        list: [
          { title: "Blog Post", value: "post" },
          { title: "Press Release", value: "press-release" },
          { title: "External", value: "external" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'visible',
      title: 'Visible on Website',
      type: 'boolean',
      initialValue: true,
      description: 'Toggle to show or hide this document on the site',
    }),
    defineField({
      name: 'intro',
      type: 'text',
    }),
    defineField({
      name: 'body',
      type: 'array',
      of: [{ type: 'block' }],
    }),
    defineField({
      name: 'mainImage',
      title: 'Main Image',
      type: 'reference',
      to: [{ type: 'sharedImage' }],
    }),
    defineField({
      name: 'sharedImages',
      title: 'Shared Images',
      type: 'array',
      of: [
        defineField({
          name: 'sharedImageRef',
          type: 'reference',
          to: [{ type: 'sharedImage' }],
        }),
      ],
    }),
    defineField({
      name: 'files',
      type: 'array',
      of: [{ type: 'file' }],
    }),

    // ── SEO ─────────────────────────────────────────────────────────
    defineField({
      name: 'seoDescription',
      title: 'Meta-omschrijving',
      type: 'text',
      rows: 3,
      description: 'De tekst die Google onder de titel toont in zoekresultaten. Streef naar 120-156 tekens.',
      validation: (rule) => rule.max(160).warning('Boven de 160 tekens wordt de omschrijving afgekapt in zoekresultaten.'),
    }),
    defineField({
      name: 'focusKeyword',
      title: 'Focus-zoekwoord',
      type: 'string',
      description: 'Het belangrijkste zoekwoord/zin waar dit artikel op gevonden moet worden. Wordt gebruikt voor de SEO-score hieronder.',
    }),
    defineField({
      name: 'seoAnalysis',
      title: 'SEO-score',
      type: 'string',
      components: { field: SeoScorePanel },
    }),
  ],
})
