import { defineType, defineField } from "sanity";

// Duplicate of resultsBlockSection.ts, redesigned to feed the new
// StatsBlock.tsx component: a rounded card with heading/description on the
// left and a 2x2 grid of counted-up stats on the right (no image, no trend
// arrows — just value + label + blurb per stat).
export default defineType({
    name: "statsBlockSection",
    title: "Stats Block",
    type: "object",
    fields: [
        defineField({
            name: "heading",
            type: "string",
            title: "Heading",
        }),
        defineField({
            name: "description",
            type: "text",
            rows: 3,
            title: "Description",
        }),
        defineField({
            name: "stats",
            type: "array",
            title: "Stats",
            validation: (r) => r.max(4).warning("Alleen de eerste 4 stats worden getoond (grid van 2x2)."),
            of: [
                defineField({
                    name: "stat",
                    type: "object",
                    title: "Stat",
                    fields: [
                        defineField({ name: "value", type: "string", title: "Value", description: "Bijv. \"5+\" of \"30\"." }),
                        defineField({ name: "label", type: "string", title: "Label", description: "Bijv. \"Clients\"." }),
                        defineField({ name: "blurb", type: "text", rows: 3, title: "Blurb" }),
                    ],
                    preview: {
                        select: { value: "value", label: "label" },
                        prepare({ value, label }) {
                            return { title: [value, label].filter(Boolean).join(" ") || "Stat" };
                        },
                    },
                }),
            ],
        }),
    ],
    preview: {
        select: { title: "heading" },
        prepare({ title }) {
            return { title: title || "Stats Block" };
        },
    },
});
