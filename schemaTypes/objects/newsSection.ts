import { defineType, defineField } from "sanity";

export default defineType({
    name: "newsSection",
    title: "Page Section",
    type: "object",
    fields: [
        defineField({ name: "title", type: "localizedString", initialValue: { nl: "Recent nieuws", en: "Latest news", de: "Aktuelle News" } }),
        defineField({ name: "bgColor", type: "string", initialValue: "bg-white" }),
        defineField({ name: "limit", type: "number", initialValue: 3, validation: r => r.min(1).max(12) }),
    ],
    preview: { select: { title: "title.nl" }, prepare: ({ title }) => ({ title: title || "Page Section" }) }
});