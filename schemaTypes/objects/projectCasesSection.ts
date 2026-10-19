import { defineType, defineField } from "sanity";

export default defineType({
    name: "projectCasesSection",
    title: "Projecten (cases)",
    type: "object",
    fields: [
        defineField({
            name: "heading",
            type: "localizedString",
            title: "Kop boven het overzicht",
            description: "Bijv. \"Cases\". Laat leeg voor de standaardtekst (Cases / Case studies / Referenzen).",
        }),
        defineField({
            name: "projects",
            title: "Projecten",
            type: "array",
            validation: (r) => r.min(1),
            description: "Elk project verschijnt als fototegel bovenaan en als uitgewerkte case eronder. Wissel van achtergrond per project is automatisch.",
            of: [
                defineField({
                    name: "project",
                    type: "object",
                    title: "Project",
                    fields: [
                        defineField({ name: "name", type: "localizedString", title: "Naam", description: "Bijv. \"MV Vertom Tula\".", validation: (r) => r.required() }),
                        defineField({ name: "summary", type: "localizedText", title: "Samenvatting", description: "Eén of twee zinnen: wat is het project?", validation: (r) => r.required() }),
                        defineField({
                            name: "sharedImage",
                            type: "reference",
                            title: "Foto",
                            to: [{ type: "sharedImage" }],
                            validation: (r) => r.required(),
                        }),
                        defineField({
                            name: "facts",
                            type: "array",
                            title: "Gegevens",
                            description: "Korte rijen als \"Zonnecapaciteit — 79 kWp\". De eerste twee staan ook op de fototegel.",
                            of: [
                                defineField({
                                    name: "fact",
                                    type: "object",
                                    title: "Gegeven",
                                    fields: [
                                        defineField({ name: "label", type: "localizedString", title: "Label", validation: (r) => r.required() }),
                                        defineField({ name: "value", type: "localizedString", title: "Waarde", validation: (r) => r.required() }),
                                        defineField({
                                            name: "scope",
                                            type: "string",
                                            title: "Wie heeft dit geleverd?",
                                            description: "Maak duidelijk wat Wattlab heeft geleverd en wat al aan boord was (bijv. accu's en generatoren).",
                                            options: {
                                                list: [
                                                    { title: "Geleverd door Wattlab (bijv. zonnecapaciteit)", value: "wattlab" },
                                                    { title: "Project (bijv. levering, systeemintegrator)", value: "project" },
                                                    { title: "Aan boord, niet door Wattlab geleverd (bijv. accu, generatoren)", value: "onboard" },
                                                ],
                                                layout: "radio",
                                            },
                                            initialValue: "wattlab",
                                            validation: (r) => r.required(),
                                        }),
                                    ],
                                    preview: { select: { title: "label.nl", subtitle: "value.nl", scope: "scope" }, prepare: ({ title, subtitle, scope }) => ({ title, subtitle: [subtitle, scope === "onboard" ? "(aan boord)" : scope === "project" ? "(project)" : ""].filter(Boolean).join(" ") }) },
                                }),
                            ],
                        }),
                        defineField({
                            name: "details",
                            type: "localizedText",
                            title: "Technische details",
                            description: "De uitgebreide uitleg. Verschijnt ingeklapt onder \"Technische details\".",
                        }),
                    ],
                    preview: { select: { title: "name.nl", subtitle: "summary.nl", media: "sharedImage.image" } },
                }),
            ],
        }),
        defineField({ name: "ctaTitle", type: "localizedString", title: "Afsluiting: tekst", description: "Bijv. \"Een vergelijkbaar project voor jouw schip?\"." }),
        defineField({ name: "ctaLabel", type: "localizedString", title: "Afsluiting: knoptekst" }),
        defineField({ name: "ctaHref", type: "string", title: "Afsluiting: link", initialValue: "#ContactForm" }),
    ],
    preview: {
        select: { n: "projects" },
        prepare({ n }) {
            return { title: "Projecten (cases)", subtitle: `${(n ?? []).length} projecten` };
        },
    },
});
