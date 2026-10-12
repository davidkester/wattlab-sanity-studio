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
    ],
});