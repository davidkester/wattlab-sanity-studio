import { defineType, defineField } from "sanity";

export default defineType({
    name: "siteSettings",
    type: "document",
    title: "Site Settings",
    fields: [
        defineField({
            name: "ogImage",
            title: "Social share image (OG image)",
            type: "image",
            options: { hotspot: true },
            description: "Gebruikt als voorbeeldafbeelding bij het delen van links op LinkedIn, WhatsApp, etc. Ideaal formaat: 1200x630px.",
            fields: [
                defineField({
                    name: "alt",
                    type: "string",
                    title: "Alt text",
                    validation: (r) => r.required(),
                }),
            ],
        }),
        defineField({
            name: "contactTexts",
            title: "Contactformulier (onderaan elke pagina)",
            type: "object",
            description: "Titel, beschrijving en knoptekst per taal. Laat een veld leeg om de standaardtekst van de website te gebruiken. Labels en foutmeldingen staan al in alle drie de talen in de website zelf.",
            fields: [
        defineField({
            name: "nl",
            type: "object",
            title: "Nederlands",
            options: { collapsible: true, collapsed: false },
            fields: [
                defineField({ name: "heading", type: "string", title: "Heading" }),
                defineField({ name: "description", type: "text", rows: 3, title: "Description" },),
                defineField({ name: "submitLabel", type: "string", title: "Button text (call to action)" }),
            ],
        }),
        defineField({
            name: "en",
            type: "object",
            title: "English",
            options: { collapsible: true, collapsed: true },
            fields: [
                defineField({ name: "heading", type: "string", title: "Heading" }),
                defineField({ name: "description", type: "text", rows: 3, title: "Description" },),
                defineField({ name: "submitLabel", type: "string", title: "Button text (call to action)" }),
            ],
        }),
        defineField({
            name: "de",
            type: "object",
            title: "Deutsch",
            options: { collapsible: true, collapsed: true },
            fields: [
                defineField({ name: "heading", type: "string", title: "Heading" }),
                defineField({ name: "description", type: "text", rows: 3, title: "Description" },),
                defineField({ name: "submitLabel", type: "string", title: "Button text (call to action)" }),
            ],
        }),
            ],
        }),
    ],
});