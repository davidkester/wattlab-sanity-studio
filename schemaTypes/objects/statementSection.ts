import { defineType, defineField } from "sanity";

export default defineType({
    name: "statementSection",
    title: "Statement (groot voordeel)",
    type: "object",
    fields: [
        defineField({
            name: "variant",
            type: "string",
            title: "Variant",
            description:
                "Donker: marineblauwe band, met of zonder afbeelding naast de tekst. Beeld: afgeronde fotokaart in de pagina met de tekst linksonder. " +
                "Wit: stelling met uitleg, met of zonder afbeelding naast de tekst. Pauze: korte grijze band met één kleinere zin. " +
                "Wissel de varianten af: nooit twee keer dezelfde achter elkaar.",
            options: {
                list: [
                    { title: "Donker (alleen tekst)", value: "dark" },
                    { title: "Beeld (foto met tekst)", value: "image" },
                    { title: "Illustratie (donker, beeld loopt door tot de rand)", value: "illustration" },
                    { title: "Wit (twee kolommen)", value: "white" },
                    { title: "Pauze (grijs, korte zin)", value: "pause" },
                ],
                layout: "radio",
            },
            initialValue: "dark",
        }),
        defineField({ name: "lineOne", type: "localizedString", title: "Regel 1", description: "Bijv. 'Generator uit.' Kort, met een punt." }),
        defineField({ name: "lineTwo", type: "localizedString", title: "Regel 2", description: "Bijv. 'WEstack aan.' Bij de variant Pauze worden beide regels één zin." }),
        defineField({
            name: "twoTone",
            type: "boolean",
            title: "Regel 1 in een lichtere kleur",
            description: "Aan: regel 1 is grijs en regel 2 donker (of wit). Mooi voor een uit/aan-contrast. Uit: beide regels in dezelfde kleur.",
            initialValue: true,
            hidden: ({ parent }) => parent?.variant === "pause",
        }),
        defineField({ name: "description", type: "localizedText", title: "Beschrijving", description: "Maximaal drie korte regels." }),
        defineField({
            name: "image",
            type: "image",
            title: "Afbeelding",
            description:
                "Beeld: verplicht, wordt een afgeronde kaart met een donker verloop (kies een foto waarvan de onderkant niet te licht is). " +
                "Donker en Wit: optioneel, de foto komt dan rechts naast de tekst (staand of liggend 4:3 werkt het best). Zonder afbeelding is het een tekstband. " +
                "Illustratie: een SVG of PNG/WebP met doorzichtige achtergrond (± 2400 px breed); het beeld wordt rechts en onderaan afgekapt.",
            options: { hotspot: true },
            hidden: ({ parent }) => parent?.variant === "pause",
            validation: (r) =>
                r.custom((value, context) => {
                    const variant = (context.parent as { variant?: string } | undefined)?.variant
                    return variant === "image" && !value ? "Kies een afbeelding voor de variant Beeld." : true
                }),
        }),
        defineField({ name: "imageAlt", type: "localizedString", title: "Alt text afbeelding", hidden: ({ parent }) => parent?.variant === "pause" }),
        defineField({ name: "ctaLabel", type: "localizedString", title: "Knoptekst (optioneel)" }),
        defineField({ name: "ctaHref", type: "string", title: "Knoplink", hidden: ({ parent }) => !parent?.ctaLabel }),
    ],
    preview: {
        select: { a: "lineOne.nl", b: "lineTwo.nl", variant: "variant", media: "image" },
        prepare: ({ a, b, variant, media }) => ({ title: [a, b].filter(Boolean).join(" ") || "Statement", subtitle: variant, media }),
    },
});
