import { defineType, defineField } from "sanity";

export default defineType({
    name: "specsTableSection",
    title: "Specs Table",
    type: "object",
    fields: [
        defineField({ name: "heading", type: "string", title: "Heading", description: "Use ~word~ to highlight; \\n for line break." }),
        defineField({
            name: "rows",
            type: "array",
            title: "Rows",
            of: [
                defineField({
                    name: "row",
                    type: "object",
                    title: "Row",
                    fields: [
                        defineField({ name: "label", type: "string", title: "Label", description: "Bijv. \"Total capacity\"." }),
                        defineField({ name: "value", type: "text", rows: 3, title: "Value", description: "Meerdere regels mogen. Gebruik ¹ voor een voetnoot." }),
                    ],
                    preview: { select: { title: "label", subtitle: "value" } },
                }),
            ],
        }),
        defineField({ name: "footnote", type: "text", rows: 2, title: "Footnote (optional)" }),
    ],
    preview: {
        select: { title: "heading" },
        prepare({ title }) { return { title: title || "Specs Table" }; },
    },
});
