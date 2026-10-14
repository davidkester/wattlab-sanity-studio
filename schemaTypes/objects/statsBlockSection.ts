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
            name: "layout",
            type: "string",
            title: "Layout",
            description: "Grid: titel links, cijfers 2×2 rechts. Rij: cijfers in één rij (3–4 naast elkaar), titel erboven (optioneel).",
            options: { list: [{ title: "Grid (2×2 naast titel)", value: "grid" }, { title: "Rij (naast elkaar)", value: "row" }], layout: "radio" },
            initialValue: "grid",
        }),
        defineField({
            name: "bgColor",
            type: "string",
            title: "Achtergrond",
            description: "Wit, of een grijze band over de volle breedte.",
            options: { list: [{ title: "Grijs (schermbrede band)", value: "bg-panel" }, { title: "Wit", value: "bg-white" }], layout: "radio" },
            initialValue: "bg-panel",
        }),
        defineField({
            name: "countUp",
            type: "boolean",
            title: "Cijfers laten optellen?",
            description: "Zet uit voor certificaten of tekst (bijv. \"IEC 62619\").",
            initialValue: true,
        }),
        defineField({
            name: "stats",
            type: "array",
            title: "Stats",
            validation: (r) => r.max(4).warning("Maximaal 4 items worden getoond."),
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
