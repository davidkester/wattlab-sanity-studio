import { defineType, defineField } from "sanity";

export default defineType({
    name: "featureCardsSection",
    title: "Feature Cards (beeldkaarten)",
    type: "object",
    fields: [
        defineField({ name: "heading", type: "string", title: "Heading", description: "Use ~word~ to highlight; \\n for line break." }),
        defineField({ name: "description", type: "text", rows: 3, title: "Description", description: "Korte tekst onder de titel (optioneel)." }),
        defineField({
            name: "cards",
            type: "array",
            title: "Kaarten",
            description: "Elke kaart is een afbeelding met een titel en korte tekst in wit eronder. Met 3 of minder staan ze naast elkaar; met meer dan 3 kun je opzij scrollen.",
            validation: (r) => r.min(2).max(8),
            of: [
                defineField({
                    name: "card",
                    type: "object",
                    title: "Kaart",
                    fields: [
                        defineField({ name: "image", type: "image", title: "Afbeelding", options: { hotspot: true }, validation: (r) => r.required() }),
                        defineField({ name: "alt", type: "string", title: "Alt text" }),
                        defineField({ name: "title", type: "string", title: "Titel", description: "Bijv. 'Veiligheid'. Kort." }),
                        defineField({ name: "description", type: "text", rows: 3, title: "Tekst", description: "Twee tot drie regels." }),
                    ],
                    preview: { select: { title: "title", subtitle: "description", media: "image" } },
                }),
            ],
        }),
    ],
    preview: {
        select: { title: "heading" },
        prepare({ title }) { return { title: title || "Feature Cards" }; },
    },
});
