import { defineType, defineField } from "sanity";

export default defineType({
    name: "productsSection",
    title: "Products Section",
    type: "object",
    fields: [
        defineField({
            name: "products",
            title: "Products",
            type: "array",
            validation: (r) => r.min(1),
            of: [
                defineField({
                    name: "product",
                    type: "object",
                    fields: [
                        defineField({
                            name: "title",
                            type: "localizedString",
                            title: "Titel",
                            validation: (r) => r.required(),
                        }),
                        defineField({
                            name: "subtitle",
                            type: "localizedText",
                            title: "Ondertitel",
                        }),
                        defineField({
                            name: "sharedImage",
                            title: "Achtergrondafbeelding (Shared)",
                            type: "reference",
                            to: [{ type: "sharedImage" }],
                            validation: (r) => r.required(),
                            description: "Selecteer een afbeelding uit de Shared Image bibliotheek.",
                        }),
                        defineField({
                            name: "ctaLabel",
                            type: "localizedString",
                            title: "Knop — label",
                            initialValue: { nl: "Meer informatie", en: "Learn more", de: "Mehr erfahren" },
                        }),
                        defineField({
                            name: "ctaHref",
                            type: "string",
                            title: "Knop — link",
                            description: "Bijv. '/deep-sea' of '#ContactForm'",
                        }),
                    ],
                    preview: {
                        select: { title: "title.nl", media: "sharedImage.image" },
                        prepare({ title, media }) {
                            return { title: title || "Product", media };
                        },
                    },
                }),
            ],
        }),
    ],
    preview: {
        select: { products: "products" },
        prepare({ products }) {
            const count = Array.isArray(products) ? products.length : 0;
            return { title: "Products Section", subtitle: `${count} product${count === 1 ? "" : "s"}` };
        },
    },
});
