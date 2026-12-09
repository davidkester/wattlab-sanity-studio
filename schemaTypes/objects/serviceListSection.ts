import { defineType, defineField } from "sanity";
import { iconOptions } from "../lib/iconOptions";

export default defineType({
    name: "serviceListSection",
    title: "Diensten (overzicht + uitgewerkt)",
    type: "object",
    fields: [
        defineField({
            name: "heading",
            type: "localizedString",
            title: "Kop boven het overzicht",
            description: "Bijv. \"Wat we doen\". Laat leeg voor de standaardtekst.",
        }),
        defineField({
            name: "services",
            type: "array",
            title: "Diensten",
            validation: (r) => r.min(1),
            description: "Elke dienst verschijnt als kaart in het overzicht en als uitgewerkte sectie eronder (afwisselend wit en grijs).",
            of: [
                defineField({
                    name: "service",
                    type: "object",
                    title: "Dienst",
                    fields: [
                        defineField({ name: "title", type: "localizedString", title: "Titel", validation: (r) => r.required() }),
                        defineField({ name: "summary", type: "localizedText", title: "Samenvatting (overzicht)", description: "Eén korte zin op de kaart in het overzicht.", validation: (r) => r.required() }),
                        defineField({ name: "description", type: "localizedText", title: "Toelichting", description: "Eén of twee zinnen bij de uitgewerkte dienst. Details horen in de punten.", validation: (r) => r.required() }),
                        defineField({
                            name: "bullets",
                            type: "array",
                            title: "Korte punten",
                            description: "Drie of vier concrete punten (wat doen we, welke techniek). Niet de toelichting herhalen.",
                            of: [{ type: "localizedString" }],
                        }),
                        defineField({ name: "iconName", type: "string", title: "Icoon (overzicht)", options: { list: iconOptions } }),
                        defineField({ name: "sharedImage", type: "reference", title: "Foto", to: [{ type: "sharedImage" }] }),
                    ],
                    preview: { select: { title: "title.nl", subtitle: "summary.nl", media: "sharedImage.image" } },
                }),
            ],
        }),
        defineField({ name: "ctaTitle", type: "localizedString", title: "Afsluiting: tekst", description: "Bijv. \"Een storing of aanpassing aan boord?\"." }),
        defineField({ name: "ctaLabel", type: "localizedString", title: "Afsluiting: knoptekst (ook bij elke dienst: tekst vast)" }),
        defineField({ name: "ctaHref", type: "string", title: "Afsluiting: link", initialValue: "#ContactForm" }),
    ],
    preview: {
        select: { n: "services" },
        prepare({ n }) {
            return { title: "Diensten", subtitle: `${(n ?? []).length} diensten` };
        },
    },
});
