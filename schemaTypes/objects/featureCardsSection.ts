import { defineType, defineField } from "sanity";

export default defineType({
    name: "featureCardsSection",
    title: "Feature Cards (beeldkaarten)",
    type: "object",
    fields: [
        defineField({ name: "heading", type: "localizedString", title: "Heading", description: "Use ~word~ to highlight; \\n for line break." }),
        defineField({
            name: "cards",
            type: "array",
            title: "Kaarten",
            description: "Elke kaart is een grote afbeelding met een titel en korte tekst eronder. Met 1 of 2 kaarten staan ze naast elkaar; bij 3 of meer kun je opzij scrollen (een stuk van de volgende kaart blijft zichtbaar).",
            validation: (r) => r.min(1).max(8),
            of: [
                defineField({
                    name: "card",
                    type: "object",
                    title: "Kaart",
                    fields: [
                        defineField({ name: "image", type: "image", title: "Afbeelding", options: { hotspot: true }, validation: (r) => r.required() }),
                        defineField({ name: "alt", type: "localizedString", title: "Alt text" }),
                        defineField({ name: "title", type: "localizedString", title: "Titel", description: "Bijv. 'Veiligheid'. Kort." }),
                        defineField({ name: "description", type: "localizedText", title: "Tekst", description: "Twee tot drie regels." }),
                    ],
                    preview: { select: { title: "title.nl", subtitle: "description.nl", media: "image" } },
                }),
            ],
        }),
    ],
    preview: {
        select: { title: "heading.nl" },
        prepare({ title }) { return { title: title || "Feature Cards" }; },
    },
});
