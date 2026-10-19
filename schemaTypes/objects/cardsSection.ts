import { iconOptions } from "../lib/iconOptions";
import { defineType, defineField } from "sanity";

export default defineType({
    name: "cardsSection",
    title: "Cards Section",
    type: "object",
    fields: [
        defineField({ name: "label", type: "localizedString", title: "Label" }),
        defineField({ name: "heading", type: "localizedString", title: "Heading" }),
        defineField({
            name: "cards",
            title: "Cards",
            type: "array",
            of: [
                defineField({
                    name: "card",
                    type: "object",
                    fields: [
                        defineField({
                            name: "iconName",
                            type: "string",
                            title: "Icon",
                            options: { list: iconOptions }
                        }),
                        defineField({ name: "title", type: "localizedString", title: "Card title" }),
                        defineField({ name: "description", type: "localizedText", title: "Card description" }),
                    ],
                }),
            ],
        }),
        defineField({ name: "buttonText", type: "localizedString", title: "Button text" }),
        defineField({ name: "buttonHref", type: "string", title: "Button link" }),
    ],
});
