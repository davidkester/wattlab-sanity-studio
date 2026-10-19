import { defineType, defineField } from "sanity";

export default defineType({
    name: "resultsBlockSection",
    title: "Results Block",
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
        }),
        defineField({
            name: "description",
            type: "localizedText",
        }),
        defineField({
            name: "image",
            type: "image",
            title: "Illustration",
            options: { hotspot: true },
        }),
        defineField({
            name: "stats",
            type: "array",
            title: "Stats",
            of: [
                defineField({
                    name: "stat",
                    type: "object",
                    title: "Stat",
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
                            },
                        }),
                        defineField({ name: "value", type: "string", title: "Value" }),
                        defineField({ name: "title", type: "localizedString", title: "Title" }),
                        defineField({ name: "blurb", type: "localizedText", title: "Blurb" }),
                    ],
                }),
            ],
        }),
    ],
    preview: {
        select: { title: "heading.nl", media: "image" },
        prepare({ title, media }) {
            return { title: title || "Results Block", media };
        },
    },
});
