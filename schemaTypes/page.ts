import { defineType, defineField } from "sanity";
import { slugIsUnique } from "./lib/slugIsUnique";
import { SeoScorePanel } from "../components/SeoScorePanel";

export default defineType({
    name: "page",
    type: "document",
    title: "Page Layouts",
    fields: [
        defineField({ name: "title", type: "string", validation: r => r.required() }),
        defineField({
            name: "slug",
            type: "slug",
            options: { source: "title", maxLength: 96, isUnique: slugIsUnique },
            validation: r => r.required(),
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
            ],
        }),

        // ── SEO ─────────────────────────────────────────────────────────
        defineField({
            name: "seoTitle",
            title: "SEO-titel (optioneel)",
            type: "string",
            description: "Korte versie van de titel voor Google-zoekresultaten (max. 60 tekens). Laat leeg om de paginatitel te gebruiken.",
            validation: (rule) => rule.max(60).warning("SEO-titels langer dan 60 tekens worden afgekapt in zoekresultaten."),
        }),
        defineField({
            name: "seoDescription",
            title: "Meta-omschrijving",
            type: "text",
            rows: 3,
            description: "De tekst die Google onder de titel toont in zoekresultaten. Streef naar 120-156 tekens.",
            validation: (rule) => rule.max(160).warning("Boven de 160 tekens wordt de omschrijving afgekapt in zoekresultaten."),
        }),
        defineField({
            name: "focusKeyword",
            title: "Focus-zoekwoord",
            type: "string",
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
