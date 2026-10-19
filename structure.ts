import type { StructureBuilder, StructureResolverContext } from "sanity/structure";
import { AddIcon, TranslateIcon } from "@sanity/icons";
import { TranslationOverview } from "./components/TranslationOverview";

// Document types managed by @sanity/document-internationalization — these get
// grouped in the desk by "page family" (one folder per page, containing its
// NL/EN/DE variants) instead of one long flat, alphabetical list mixing every
// language together.
const TRANSLATED_TYPES: { type: string; title: string }[] = [
    { type: "post", title: "Blog Posts" },
    { type: "press-release", title: "Press Releases" },
    { type: "jobPost", title: "Vacatures" },
];

const LANGUAGE_LABEL: Record<string, string> = {
    nl: "Nederlands",
    en: "English",
    de: "Deutsch",
};

async function buildFamilyList(
    S: StructureBuilder,
    context: StructureResolverContext,
    docType: string,
    listTitle: string
) {
    // "drafts" perspective: a brand-new translation is unpublished at first —
    // without this, it's invisible here until someone publishes it, and it'd
    // look like "Translate" silently did nothing.
    const client = context.getClient({ apiVersion: "2023-01-01" }).withConfig({ perspective: "drafts" });

    // Base = the NL document (or an untranslated legacy doc without a
    // language set) — this is what every family is grouped under.
    const bases = await client.fetch<{ _id: string; title?: string }[]>(
        `*[_type == $type && (language == "nl" || !defined(language))] | order(title asc){ _id, title }`,
        { type: docType }
    );

    const items = bases.map((base) =>
        S.listItem()
            .id(base._id)
            .title(base.title || "(Zonder titel)")
            .child(async () => {
                const meta = await client.fetch<{
                    translations?: { _key: string; id: string; title?: string }[];
                } | null>(
                    `*[_type == "translation.metadata" && $id in translations[].value._ref][0]{
                        "translations": translations[]{ "_key": _key, "id": value->_id, "title": value->title }
                    }`,
                    { id: base._id }
                );

                const translations = meta?.translations?.filter((t) => t.id) ?? [];

                // No translation.metadata yet (brand-new, untranslated doc) —
                // just show the base document itself.
                const rows = translations.length
                    ? translations
                    : [{ _key: "nl", id: base._id, title: base.title }];

                // Only one language exists (the common "duplicate/leftover
                // page" case) — skip the redundant single-row list and go
                // straight to the document, so Delete is one click away
                // instead of two.
                if (rows.length === 1) {
                    return S.document().schemaType(docType).documentId(rows[0].id);
                }

                return S.list()
                    .title(base.title || "(Zonder titel)")
                    .items(
                        rows.map((t) =>
                            S.listItem()
                                .id(t.id)
                                .title(`${LANGUAGE_LABEL[t._key] ?? t._key.toUpperCase()}`)
                                .child(S.document().schemaType(docType).documentId(t.id))
                        )
                    );
            })
    );

    return S.list()
        .title(listTitle)
        .menuItems([
            S.menuItem()
                .title(`Nieuw${docType === "page" ? "e pagina" : docType === "post" ? " blogpost" : " persbericht"}`)
                .icon(AddIcon)
                .intent({ type: "create", params: { type: docType } }),
        ])
        .items(items);
}

export const structure = (S: StructureBuilder, context: StructureResolverContext) =>
    S.list()
        .title("Content")
        .items([
            S.listItem()
                .title("Site Settings")
                .id("siteSettings")
                .child(
                    S.document()
                        .schemaType("siteSettings")
                        .documentId("siteSettings") // vaste ID, dus altijd hetzelfde document
                ),
            S.divider(),

            // Pagina's: één document per pagina met alle talen erin.
            S.documentTypeListItem("page").title("Pagina's"),
            S.listItem()
                .title("Vertalingen controleren")
                .icon(TranslateIcon)
                .id("translation-overview")
                .child(S.component(TranslationOverview).title("Vertalingen controleren")),
            S.divider(),

            ...TRANSLATED_TYPES.map(({ type, title }) =>
                S.listItem()
                    .id(type)
                    .title(title)
                    .child(() => buildFamilyList(S, context, type, title))
            ),
            S.divider(),

            ...S.documentTypeListItems().filter(
                (item) =>
                    item.getId() !== "siteSettings" &&
                    item.getId() !== "page" &&
                    !TRANSLATED_TYPES.some(({ type }) => type === item.getId())
            ),
        ]);
