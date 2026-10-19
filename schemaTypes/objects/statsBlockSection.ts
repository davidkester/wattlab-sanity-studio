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
            name: "inFirstScreen",
            type: "boolean",
            title: "Toon in het eerste scherm (onder de hero)",
            description:
                "AAN: dit blok wordt een smalle grijze strook direct onder het beeld van de Hero erboven. " +
                "Hero + cijfers vullen samen het eerste scherm: je ziet de cijfers meteen bij het openen van de pagina, volledig in beeld, met daaronder nog een stukje wit zodat duidelijk is dat de pagina doorgaat. " +
                "Voorwaarde: dit blok moet DIRECT ONDER een Hero staan, anders staat hij gewoon als normaal blok op de pagina. " +
                "Gebruik 3 of 4 cijfers met korte teksten (de beschrijving onder een cijfer verschijnt alleen op een groot scherm). " +
                "Heading, Description, Layout en Achtergrond doen dan niets en zijn verborgen. " +
                "UIT: het blok staat als gewone sectie ergens op de pagina (wit of grijs), buiten het eerste scherm.",
            initialValue: false,
            validation: (Rule) =>
                Rule.custom((value, context) => {
                    if (!value) return true
                    const key = (context.path?.[1] as { _key?: string } | undefined)?._key
                    const sections = ((context.document as { sections?: { _key: string; _type: string }[] } | undefined)?.sections) ?? []
                    const idx = sections.findIndex((x) => x._key === key)
                    if (idx > 0 && sections[idx - 1]?._type === "heroSection") return true
                    return "Dit blok staat niet direct onder een Hero. Verplaats het, of zet deze optie uit: anders wordt het een gewoon blok."
                }).warning(),
        }),
        defineField({
            name: "heading",
            type: "localizedString",
            title: "Heading",
            hidden: ({ parent }) => !!parent?.inFirstScreen,
        }),
        defineField({
            name: "description",
            type: "localizedText",
            title: "Description",
            hidden: ({ parent }) => !!parent?.inFirstScreen,
        }),
        defineField({
            name: "layout",
            type: "string",
            title: "Layout",
            description: "Grid: titel links, cijfers 2×2 rechts. Rij: cijfers in één rij (3–4 naast elkaar), titel erboven (optioneel).",
            options: { list: [{ title: "Grid (2×2 naast titel)", value: "grid" }, { title: "Rij (naast elkaar)", value: "row" }], layout: "radio" },
            initialValue: "grid",
            hidden: ({ parent }) => !!parent?.inFirstScreen,
        }),
        defineField({
            name: "bgColor",
            type: "string",
            title: "Achtergrond",
            description: "Wit, of een grijze band over de volle breedte.",
            options: { list: [{ title: "Grijs (schermbrede band)", value: "bg-panel" }, { title: "Wit", value: "bg-white" }], layout: "radio" },
            initialValue: "bg-panel",
            hidden: ({ parent }) => !!parent?.inFirstScreen,
        }),
        defineField({
            name: "ctaLabel",
            type: "localizedString",
            title: "Knoptekst onder de cijfers (optioneel)",
            description: "Laat leeg voor geen knop. Bijv. 'Vraag een berekening aan'.",
            hidden: ({ parent }) => !!parent?.inFirstScreen,
        }),
        defineField({
            name: "ctaHref",
            type: "string",
            title: "Knoplink",
            description: "Bijv. #ContactForm (scrollt naar het formulier) of /quote.",
            hidden: ({ parent }) => !!parent?.inFirstScreen || !parent?.ctaLabel,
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
                        defineField({ name: "label", type: "localizedString", title: "Label", description: "Bijv. \"Clients\"." }),
                        defineField({ name: "blurb", type: "localizedText", title: "Blurb" }),
                    ],
                    preview: {
                        select: { value: "value", label: "label.nl" },
                        prepare({ value, label }) {
                            return { title: [value, label].filter(Boolean).join(" ") || "Stat" };
                        },
                    },
                }),
            ],
        }),
        defineField({
            name: "regulation",
            type: "object",
            title: "Regelgeving (optioneel strook onder de cijfers)",
            description: "Vier korte punten over het effect op regelgeving (EEXI, CII, FuelEU, EU ETS). Verschijnt onder de cijfers, met de knop eronder.",
            options: { collapsible: true, collapsed: true },
            fields: [
                defineField({ name: "label", type: "localizedString", title: "Label", description: "Bijv. \"Impact op regelgeving\"." }),
                defineField({
                    name: "items",
                    type: "array",
                    title: "Punten",
                    validation: (r) => r.max(4).warning("Maximaal 4 punten passen netjes naast elkaar."),
                    of: [
                        defineField({
                            name: "item",
                            type: "object",
                            title: "Punt",
                            fields: [
                                defineField({
                                    name: "trend",
                                    type: "string",
                                    title: "Richting",
                                    options: { list: [{ title: "Omhoog (verbetert)", value: "up" }, { title: "Omlaag (daalt)", value: "down" }], layout: "radio", direction: "horizontal" },
                                    initialValue: "up",
                                }),
                                defineField({ name: "title", type: "localizedString", title: "Titel", validation: (r) => r.required() }),
                                defineField({ name: "blurb", type: "localizedText", title: "Tekst", description: "Hou het kort: maximaal ongeveer vier regels." }),
                            ],
                            preview: { select: { title: "title.nl", subtitle: "trend" } },
                        }),
                    ],
                }),
            ],
        }),
    ],
    preview: {
        select: { title: "heading.nl" },
        prepare({ title }) {
            return { title: title || "Stats Block" };
        },
    },
});
