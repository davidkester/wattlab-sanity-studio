import { defineType, defineField } from "sanity";

export default defineType({
    name: "splitHeroSection",
    title: "Split Hero Section",
    type: "object",
    fields: [
        defineField({
            name: "heading",
            type: "localizedString",
            title: "Heading",
            description: "Use ~word~ to highlight; \\n for line break.",
        }),
        defineField({
            name: "description",
            type: "localizedText",
            title: "Description",
        }),
        defineField({
            name: "showCta",
            type: "boolean",
            title: "Show Call-to-Action Button?",
            initialValue: true,
        }),
        defineField({
            name: "ctaLabel",
            type: "localizedString",
            title: "CTA Label",
            hidden: ({ parent }) => !parent?.showCta,
        }),
        defineField({
            name: "ctaHref",
            type: "string",
            title: "CTA Link",
            hidden: ({ parent }) => !parent?.showCta,
        }),

        defineField({
            name: "sharedImage",
            title: "Image (Shared)",
            type: "reference",
            to: [{ type: "sharedImage" }],
            validation: (r) => r.required(),
            description: "Select an image from the Shared Image library.",
        }),

        defineField({
            name: "imageHeight",
            type: "number",
            title: "Image Height (px)",
            description: "Leave empty to use the default (520px).",
        }),


        defineField({
            name: "disableShadow",
            type: "boolean",
            title: "Disable Image Shadow?",
            description: "Turn off the drop shadow on the image",
            initialValue: false,
        }),

        defineField({
            name: "reverse",
            type: "boolean",
            title: "Reverse Layout?",
            description: "Image on left, text on right",
            initialValue: false,
        }),
        defineField({
            name: "bgColor",
            type: "string",
            title: "Achtergrond",
            description: "Wit, of een grijze band over de volle breedte. Wissel af zodat er niet te veel grijze banden achter elkaar staan.",
            options: { list: [{ title: "Wit", value: "bg-white" }, { title: "Grijs (schermbrede band)", value: "bg-panel" }], layout: "radio" },
            initialValue: "bg-white",
        }),
    ],
    preview: {
        select: { title: "heading.nl", media: "sharedImage.image" },
        prepare({ title, media }) {
            return { title: title || "Split Hero Section", media };
        },
    },
});
