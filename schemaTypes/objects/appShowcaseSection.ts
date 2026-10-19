import { defineType, defineField } from "sanity";

export default defineType({
    name: "appShowcaseSection",
    title: "App Showcase",
    type: "object",
    fields: [
        defineField({ name: "label", type: "localizedString", title: "Label", description: "Klein label boven de titel (optioneel)." }),
        defineField({ name: "heading", type: "localizedString", title: "Heading", description: "Use ~word~ to highlight; \\n for line break." }),
        defineField({ name: "description", type: "localizedText", title: "Description" }),
        defineField({
            name: "bgColor",
            type: "string",
            title: "Achtergrond",
            description: "Wit, of een grijze schermbrede band. Wissel af met de secties erboven en eronder.",
            options: { list: [{ title: "Wit", value: "bg-white" }, { title: "Grijs (band)", value: "bg-panel" }], layout: "radio" },
            initialValue: "bg-white",
        }),
        defineField({ name: "showCta", type: "boolean", title: "Show Call-to-Action Button?", initialValue: false }),
        defineField({ name: "ctaLabel", type: "localizedString", title: "CTA Label", hidden: ({ parent }) => !parent?.showCta }),
        defineField({ name: "ctaHref", type: "string", title: "CTA Link", hidden: ({ parent }) => !parent?.showCta }),
        defineField({
            name: "screens",
            type: "array",
            title: "App screens",
            description: "1 tot 3 schermafbeeldingen, bij voorkeur staand (verhouding 9:19,5).",
            validation: (r) => r.min(1).max(3),
            of: [
                defineField({
                    name: "screen",
                    type: "object",
                    title: "Screen",
                    fields: [
                        defineField({ name: "image", type: "image", title: "Image", options: { hotspot: true }, validation: (r) => r.required() }),
                        defineField({ name: "alt", type: "localizedString", title: "Alt text" }),
                    ],
                    preview: { select: { title: "alt.nl", media: "image" }, prepare: ({ title, media }) => ({ title: title || "Screen", media }) },
                }),
            ],
        }),
        defineField({
            name: "drawFrame",
            type: "boolean",
            title: "Telefoonrand tekenen?",
            description: "Aan: de website tekent een telefoonrand om kale schermafbeeldingen. Uit: je afbeeldingen hebben al een telefoon eromheen (transparante PNG).",
            initialValue: false,
        }),
        defineField({ name: "reverse", type: "boolean", title: "Reverse Layout?", description: "Telefoons links, tekst rechts", initialValue: false }),
    ],
    preview: {
        select: { title: "heading.nl" },
        prepare({ title }) { return { title: title || "App Showcase" }; },
    },
});
