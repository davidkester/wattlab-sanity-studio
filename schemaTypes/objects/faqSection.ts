import { defineType, defineField } from "sanity";

export default defineType({
    name: "faqSection",
    title: "FAQ Section",
    type: "object",
    fields: [
        defineField({
            name: "title",
            type: "localizedString",
            title: "Title",
            initialValue: { nl: "Veelgestelde vragen", en: "Frequently Asked Questions", de: "Häufig gestellte Fragen" },
        }),
        defineField({
            name: "subtitle",
            type: "localizedString",
            title: "Subtitle",
        }),
        defineField({
            name: "categories",
            type: "array",
            title: "Categories",
            of: [
                defineField({
                    name: "faqCategory",
                    type: "object",
                    title: "FAQ Category",
                    fields: [
                        defineField({
                            name: "heading",
                            type: "localizedString",
                            title: "Category Heading",
                            description: "Write words like ~example~ to highlight text in primaryColor",
                            validation: (r) => r.required(),
                        }),
                        defineField({
                            name: "items",
                            type: "array",
                            title: "Questions",
                            of: [
                                defineField({
                                    name: "faqItem",
                                    type: "object",
                                    title: "FAQ Item",
                                    fields: [
                                        defineField({
                                            name: "question",
                                            type: "localizedString",
                                            title: "Question",
                                            validation: (r) => r.required(),
                                        }),
                                        defineField({
                                            name: "answer",
                                            type: "localizedText",
                                            title: "Answer",
                                        }),
                                    ],
                                }),
                            ],
                        }),
                    ],
                }),
            ],
        }),
        defineField({
            name: "bgColor",
            type: "string",
            title: "Background color class",
            initialValue: "bg-white",
        }),
    ],
});
