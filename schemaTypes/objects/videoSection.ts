import { defineType, defineField } from "sanity";

export default defineType({
    name: "videoSection",
    title: "Video Section",
    type: "object",
    fields: [
        defineField({ name: "heading", type: "string", title: "Heading", description: "Use ~word~ to highlight; \\n for line break." }),
        defineField({ name: "description", type: "text", rows: 3, title: "Description", description: "Korte tekst onder de titel (optioneel, max. een paar regels)." }),
        defineField({
            name: "source",
            type: "string",
            title: "Video source",
            options: { list: [{ title: "YouTube", value: "youtube" }, { title: "Uploaded file (mp4)", value: "file" }], layout: "radio" },
            initialValue: "youtube",
        }),
        defineField({
            name: "youtubeUrl",
            type: "url",
            title: "YouTube URL",
            description: "Bijv. https://www.youtube.com/watch?v=... of https://youtu.be/...",
            hidden: ({ parent }) => parent?.source === "file",
        }),
        defineField({
            name: "videoFile",
            type: "file",
            title: "Video file (mp4)",
            options: { accept: "video/mp4" },
            hidden: ({ parent }) => parent?.source !== "file",
        }),
        defineField({
            name: "poster",
            type: "image",
            title: "Poster image",
            description: "Wordt getoond met een play-knop. De video laadt pas na een klik. Verhouding 16:9.",
            options: { hotspot: true },
            validation: (r) => r.required(),
        }),
        defineField({
            name: "mobilePoster",
            type: "image",
            title: "Mobile poster image (optional, 4:5)",
            description: "Verticale (4:5) versie van de poster. Alleen op telefoons getoond. Vul hieronder dan ook de mobiele video in.",
            options: { hotspot: true },
        }),
        defineField({
            name: "mobileYoutubeUrl",
            type: "url",
            title: "Mobile YouTube URL (optional)",
            description: "YouTube-link van de verticale of 4:5-video. Een aparte upload op YouTube; Shorts-links werken ook.",
            hidden: ({ parent }) => parent?.source === "file",
        }),
        defineField({
            name: "mobileVideoFile",
            type: "file",
            title: "Mobile video file (optional, mp4)",
            options: { accept: "video/mp4" },
            hidden: ({ parent }) => parent?.source !== "file",
        }),
        defineField({ name: "posterAlt", type: "string", title: "Poster alt text" }),
        defineField({ name: "caption", type: "string", title: "Caption (optional)", description: "Bijschrift onder de video." }),
    ],
    preview: {
        select: { title: "heading", media: "poster" },
        prepare({ title, media }) { return { title: title || "Video Section", media }; },
    },
});
