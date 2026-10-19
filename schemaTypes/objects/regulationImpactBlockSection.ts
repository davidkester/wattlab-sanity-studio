import { defineType, defineField } from "sanity";

export default defineType({
    name: "regulationImpactBlockSection",
    title: "Regulation Impact Block",
    type: "object",
    fields: [
        defineField({
            name: "label",
            type: "localizedString",
            title: "Label",
        }),
        defineField({
            name: "heading",
            type: "localizedString",
            title: "Heading",
            description: "Use \\n for a new line and ~word~ to highlight (primary color).",
        }),
        defineField({
            name: "bgColor",
            type: "string",
            title: "Achtergrond",
            description: "Wit, of een grijze schermbrede band. Wissel af met de secties erboven en eronder.",
            options: { list: [{ title: "Wit", value: "bg-white" }, { title: "Grijs (band)", value: "bg-panel" }], layout: "radio" },
            initialValue: "bg-white",
        }),
        defineField({
            name: "items",
            type: "array",
            title: "Items",
            of: [
                defineField({
                    name: "item",
                    type: "object",
                    title: "Item",
                    fields: [
                        defineField({
                            name: "trend",
                            type: "string",
                            title: "Trend",
                            options: {
                                list: [
                                    { title: "Up", value: "up" },
                                    { title: "Down", value: "down" },
                                ],
                                layout: "radio",
                                direction: "horizontal",
                            },
                            validation: (Rule) => Rule.required(),
                        }),
                        defineField({
                            name: "title",
                            type: "localizedString",
                            title: "Title",
                            validation: (Rule) => Rule.required(),
                        }),
                        defineField({
                            name: "blurb",
                            type: "localizedText",
                            title: "Blurb",
                            description: "Supports \\n and ~highlight~.",
                        }),
                    ],
                }),
            ],
            validation: (Rule) => Rule.min(1),
        }),
    ],
    preview: {
        select: { title: "heading.nl" },
        prepare({ title }) {
            return { title: title ? `Regulation Impact: ${title}` : "Regulation Impact Block" };
        },
    },
});
