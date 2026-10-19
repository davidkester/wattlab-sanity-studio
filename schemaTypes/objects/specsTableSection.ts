import { defineType, defineField } from "sanity";

export default defineType({
    name: "specsTableSection",
    title: "Specs Table",
    type: "object",
    fields: [
        defineField({ name: "heading", type: "localizedString", title: "Heading", description: "Use ~word~ to highlight; \\n for line break." }),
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
                        defineField({ name: "label", type: "localizedString", title: "Label", description: "Bijv. \"Total capacity\"." }),
                        defineField({ name: "value", type: "localizedText", title: "Value", description: "Meerdere regels mogen. Gebruik ¹ voor een voetnoot." }),
                    ],
                    preview: { select: { title: "label.nl", subtitle: "value.nl" } },
                }),
            ],
        }),
        defineField({ name: "footnote", type: "localizedText", title: "Footnote (optional)" }),
        defineField({
            name: "bgColor",
            type: "string",
            title: "Achtergrond",
            description: "Wit, of een grijze schermbrede band. Wissel af met de secties erboven en eronder.",
            options: { list: [{ title: "Wit", value: "bg-white" }, { title: "Grijs (band)", value: "bg-panel" }], layout: "radio" },
            initialValue: "bg-white",
        }),
    ],
    preview: {
        select: { title: "heading.nl" },
        prepare({ title }) { return { title: title || "Specs Table" }; },
    },
});
