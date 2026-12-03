import { defineType, defineField } from "sanity";

export default defineType({
    name: "vacanciesListSection",
    title: "Vacancies List",
    type: "object",
    fields: [
        defineField({ name: "title", type: "localizedString", initialValue: { nl: "Klaar om bij ons te komen werken?", en: "Ready to join our team?", de: "Bereit, unserem Team beizutreten?" } }),
        defineField({ name: "subtitle", type: "localizedString", initialValue: { nl: "Openstaande vacatures", en: "Open positions", de: "Offene Stellen" } }),
        defineField({ name: "perPage", type: "number", initialValue: 5, validation: r => r.min(1).max(20) }),
        defineField({
            name: "bgColor",
            title: "Background color class",
            type: "string",
            description: "Tailwind class for the section background (e.g. bg-white, bg-black)",
            initialValue: "bg-white",
        }),
    ],
});
