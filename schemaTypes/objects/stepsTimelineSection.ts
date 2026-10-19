import { iconOptions } from "../lib/iconOptions";
import { defineType, defineField } from "sanity";

export default defineType({
    name: "stepsTimelineSection",
    title: "Steps Timeline",
    type: "object",
    fields: [
        defineField({
            name: "heading",
            type: "localizedString",
            title: "Heading",
            description: "Use \\n for a new line and ~word~ to highlight.",
        }),
        defineField({
            name: "bgColor",
            type: "string",
            title: "Achtergrond",
            description: "Wit, grijze band of donkere (marineblauwe) band. Wissel af met de secties erboven en eronder.",
            options: { list: [{ title: "Wit", value: "bg-white" }, { title: "Grijs (band)", value: "bg-panel" }, { title: "Donker (marineblauw)", value: "bg-dark" }], layout: "radio" },
            initialValue: "bg-white",
        }),
        defineField({
            name: "steps",
            type: "array",
            title: "Steps (left to right)",
            of: [
                defineField({
                    name: "step",
                    type: "object",
                    title: "Step",
                    fields: [
                        defineField({
                            name: "iconName",
                            type: "string",
                            title: "Icon",
                            options: { list: iconOptions },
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
                    preview: {
                        select: { title: "title.nl", subtitle: "iconName" },
                        prepare: ({ title, subtitle }) => ({
                            title: title || "Untitled step",
                            subtitle: subtitle ? `Icon: ${subtitle}` : "No icon",
                        }),
                    },
                }),
            ],
            validation: (Rule) => Rule.min(1),
        }),
        defineField({
            name: "activeIndex",
            type: "number",
            title: "Active index",
            description: "Zero-based index of the highlighted step. Leave empty for default (1).",
        }),
        defineField({
            name: "accentLast",
            type: "boolean",
            title: "Accent last step",
            description: "If true, the last step uses the accent color.",
            initialValue: true,
        }),
    ],
    preview: {
        select: { title: "heading.nl" },
        prepare({ title }) {
            return { title: title || "Steps Timeline" };
        },
    },
});
