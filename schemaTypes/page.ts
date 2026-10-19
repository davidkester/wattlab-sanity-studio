import { defineType, defineField } from "sanity";
import { SeoScorePanel } from "../components/SeoScorePanel";

export default defineType({
    name: "page",
    type: "document",
    title: "Page Layouts",
    // Eén document per pagina: elke tekst staat er in alle talen in (nl, en, de), en alle talen zijn verplicht.
    // Een sectie plaats je dus één keer; alleen de tekst, het adres en de SEO-velden verschillen per taal.
    preview: {
        select: { title: "title.nl", slug: "slugs.nl.current" },
        prepare: ({ title, slug }) => ({ title: title || "(Zonder titel)", subtitle: slug ? `/${slug}` : undefined }),
    },
    fields: [
        defineField({ name: "title", title: "Paginatitel", type: "localizedString", validation: (r) => r.required() }),
        defineField({
            name: "slugs",
            title: "Adres (URL) per taal",
            description: "Het deel van de URL na de taal, bijvoorbeeld \"westack-accu-binnenvaart\". Mag in alle talen hetzelfde zijn.",
            type: "localizedSlug",
            validation: (r) => r.required(),
        }),
        defineField({
            name: "sections",
            type: "array",
            of: [
                { type: "heroSection" },
                { type: "splitHeroSection" },
                { type: "vacancySection" },
                { type: "vacanciesListSection" },
                { type: "cardsSection" },
                { type: "faqSection"},
                { type: "newsSection" },
                { type: "videoHeroSection" },
                { type: "resultsBlockSection"},
                { type: "statsBlockSection"},
                { type: "videoSection" },
                { type: "appShowcaseSection" },
                { type: "statementSection" },
                { type: "featureCardsSection" },
                { type: "specsTableSection" },
                { type: "regulationImpactBlockSection" },
                { type: "stepsTimelineSection" },
                { type: "productsSection" },
                { type: "projectCasesSection" },
                { type: "serviceListSection" },
            ],
        }),

        // ── SEO ─────────────────────────────────────────────────────────
        defineField({
            name: "seoTitle",
            title: "SEO-titel (optioneel)",
            type: "localizedString",
            description: "Korte versie van de titel voor Google-zoekresultaten (max. 60 tekens). Laat leeg om de paginatitel te gebruiken.",
        }),
        defineField({
            name: "seoDescription",
            title: "Meta-omschrijving",
            type: "localizedText",
            description: "De tekst die Google onder de titel toont in zoekresultaten. Streef naar 120-156 tekens.",
        }),
        defineField({
            name: "focusKeyword",
            title: "Focus-zoekwoord",
            type: "localizedString",
            description: "Het belangrijkste zoekwoord/zin waar deze pagina op gevonden moet worden. Wordt gebruikt voor de SEO-score hieronder.",
        }),
        defineField({
            name: "seoAnalysis",
            title: "SEO-score",
            type: "string",
            components: { field: SeoScorePanel },
        }),
    ],
});
