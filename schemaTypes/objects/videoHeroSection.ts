import { defineType, defineField } from "sanity";

export default defineType({
    name: "videoHeroSection",
    title: "Video Hero",
    type: "object",
    fields: [

        defineField({
            name: "mp4Src",
            title: "MP4 video",
            type: "file",
            options: { accept: "video/mp4" },
            description: "Main source. Best compatibility (Safari, iOS, Android, Chrome, Firefox).",
        }),
        defineField({
            name: "webmSrc",
            title: "WebM video (optional)",
            type: "file",
            options: { accept: "video/webm" },
            description: "Smaller file, great in Chrome/Firefox. Not supported by Safari.",
        }),


        defineField({
            name: "poster",
            title: "Poster image",
            type: "image",
            options: { hotspot: true },
        }),

        defineField({
            name: "heightPx",
            type: "number",
            title: "Height (px)",
            description: "Leave empty for default 700",
        }),


        defineField({ name: "showOverlay", type: "boolean", title: "Show overlay?", initialValue: true }),
        defineField({ name: "label", type: "localizedString", title: "Label" }),
        defineField({ name: "heading", type: "localizedString", title: "Heading" }),
        defineField({ name: "description", type: "localizedText", }),
        defineField({ name: "ctaLabel", type: "localizedString", title: "CTA label" }),
        defineField({ name: "ctaHref", type: "string", title: "CTA href" }),


        defineField({ name: "heightClass", type: "string", initialValue: "h-[800px]" }),
        defineField({ name: "roundedClass", type: "string", initialValue: "rounded-2xl" }),
        defineField({ name: "addGradient", type: "boolean", initialValue: true }),
        defineField({ name: "bgColor", type: "string", initialValue: "bg-white" }),


        defineField({ name: "anchorId", type: "string", title: "Anchor id (optional)" }),
    ],
    preview: {
        select: { title: "heading.nl", media: "poster" },
        prepare({ title, media }) {
            return { title: title || "Video Hero", media };
        },
    },
});
