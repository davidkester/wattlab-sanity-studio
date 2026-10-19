import { defineType, defineField } from "sanity";

export default defineType({
    name: "heroSection",
    type: "object",
    title: "Hero Section",
    fields: [
        defineField({
            name: "title",
            type: "localizedString",
            description: "Use \\n to split into two lines",
            validation: (r) => r.required(),
        }),
        defineField({
            name: "subtitle",
            type: "localizedText",
            description: "Add a short supporting subtitle",
        }),
        defineField({
            name: "primaryCtaLabel",
            type: "localizedString",
            title: "Primaire knop — label",
        }),
        defineField({
            name: "primaryCtaHref",
            type: "string",
            title: "Primaire knop — link",
            description: "Bijv. '/deep-sea' of '#ContactForm'",
        }),
        defineField({
            name: "primaryCtaColor",
            title: "Primaire knop — kleur",
            type: "string",
            options: {
                list: [
                    { title: "Glass (transparant)",       value: "glass" },
                    { title: "Blauw — Gulf Blue",          value: "primary" },
                    { title: "Groen — Electric Green",     value: "secondary" },
                    { title: "Wit",                        value: "light" },
                ],
                layout: "radio",
            },
            initialValue: "glass",
        }),
        defineField({
            name: "secondaryCtaLabel",
            type: "localizedString",
            title: "Secundaire knop — label (optioneel)",
        }),
        defineField({
            name: "secondaryCtaHref",
            type: "string",
            title: "Secundaire knop — link",
            hidden: ({ parent }) => !(parent as any)?.secondaryCtaLabel,
        }),
        defineField({
            name: "secondaryCtaColor",
            title: "Secundaire knop — kleur",
            type: "string",
            options: {
                list: [
                    { title: "Glass (transparant)",       value: "glass" },
                    { title: "Blauw — Gulf Blue",          value: "primary" },
                    { title: "Groen — Electric Green",     value: "secondary" },
                    { title: "Wit",                        value: "light" },
                ],
                layout: "radio",
            },
            initialValue: "secondary",
            hidden: ({ parent }) => !(parent as any)?.secondaryCtaLabel,
        }),

        defineField({
            name: "backgroundType",
            title: "Achtergrond type",
            type: "string",
            options: {
                list: [
                    { title: "Afbeelding", value: "image" },
                    { title: "Video",      value: "video" },
                ],
                layout: "radio",
            },
            initialValue: "image",
        }),

        defineField({
            name: "backgroundShared",
            title: "Achtergrond afbeelding",
            type: "reference",
            to: [{ type: "sharedImage" }],
            description: "Selecteer een afbeelding uit de Shared Image bibliotheek.",
            hidden: ({ parent }) => (parent as any)?.backgroundType === "video",
            validation: (r) =>
                r.custom((value, ctx) => {
                    const parent = (ctx as any).parent;
                    if (parent?.backgroundType === "video") return true;
                    return value ? true : "Verplicht wanneer het achtergrond type 'Afbeelding' is.";
                }),
        }),

        defineField({
            name: "backgroundVideo",
            title: "Achtergrond video",
            type: "file",
            description: "Upload een MP4- of WebM-bestand. Houd het onder 10 MB voor goede laadtijden.",
            options: { accept: "video/mp4,video/webm" },
            hidden: ({ parent }) => (parent as any)?.backgroundType !== "video",
        }),

        defineField({
            name: "backgroundVideoPoster",
            title: "Video poster (thumbnail)",
            type: "image",
            description: "Afbeelding die zichtbaar is terwijl de video laadt. Aanbevolen: zelfde compositie als de video.",
            hidden: ({ parent }) => (parent as any)?.backgroundType !== "video",
        }),
    ],
});
