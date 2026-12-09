import { defineField, defineType } from "sanity";
import { slugIsUnique } from '../lib/slugIsUnique';
import { SeoScorePanel } from '../../components/SeoScorePanel';

export const pressReleaseType = defineType({
  name: "press-release",
  title: "Press Release",
  type: "document",
  preview: {
    select: {
      title: "title",
    },
  },
  fields: [
    defineField({
      name: "title",
      type: "string",
      description: 'Volledige persbericht-titel. Gebruik het SEO-titelveld hieronder voor zoekmachines als de titel langer is dan 60 tekens.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'seoTitle',
      title: 'SEO-titel (optioneel)',
      type: 'string',
      description: 'Korte versie van de titel voor Google-zoekresultaten (max. 60 tekens inclusief " · Wattlab"-suffix). Laat leeg om de persbericht-titel te gebruiken.',
      validation: (rule) => rule.max(60).warning('SEO-titels langer dan 60 tekens worden afgekapt in zoekresultaten.'),
    }),
    defineField({
      name: 'cardTitle',
      title: 'Kaarttitel (optioneel)',
      type: 'string',
      description: 'Korte titel voor de nieuwskaart op de homepage — moet in 2 regels passen (max. 60 tekens). Laat leeg om de persbericht-titel te gebruiken.',
      validation: (rule) => rule.max(60).warning('Langer dan 60 tekens past mogelijk niet meer op 2 regels in de kaart.'),
    }),
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "title", isUnique: slugIsUnique },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "publishedAt",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "visible",
      title: "Visible on Website",
      type: "boolean",
      initialValue: true,
      description: "Toggle to show or hide this document on the site",
    }),
    defineField({
      name: "intro",
      type: "text",
      // Allow translation: remove exclude
    }),
    defineField({
      name: "body",
      type: "array",
      of: [{ type: "block" }],
      // Allow translation: remove exclude
    }),
    defineField({
      name: "files",
      type: "array",
      of: [{ type: "file" }],
    }),
    defineField({
      name: "thumbnail",
      title: "Thumbnail Image",
      type: "reference",
      to: [{ type: "sharedImage" }],
    }),
    defineField({
      name: 'sharedImages',
      title: 'Shared Images',
      type: 'array',
      of: [
        {
          type: 'reference',
          to: [{ type: 'sharedImage' }],
        },
      ],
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
      description: 'Het belangrijkste zoekwoord/zin waar dit persbericht op gevonden moet worden. Wordt gebruikt voor de SEO-score hieronder.',
    }),
    defineField({
      name: 'seoAnalysis',
      title: 'SEO-score',
      type: 'string',
      components: { field: SeoScorePanel },
    }),
  ],
});
