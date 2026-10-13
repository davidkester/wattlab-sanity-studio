import type { SlugIsUniqueValidator } from "sanity"

/**
 * Slug uniqueness scoped to the same language.
 * This allows NL "home", EN "home", and DE "home" to coexist.
 */
export const slugIsUnique: SlugIsUniqueValidator = async (slug, context) => {
    const { document, getClient } = context;
    if (!document) return true;
    const client = getClient({ apiVersion: '2024-01-01' });

    // Normalise the document ID so we exclude both the draft and published versions
    const id = document._id.replace(/^drafts\./, '');
    const language = (document.language as string | undefined) ?? null;

    // Count documents of the same type, same slug, same language, excluding self
    const count = await client.fetch<number>(
        `count(*[
            _type == $type
            && slug.current == $slug
            && language == $language
            && _id != $id
            && _id != $draftId
        ])`,
        { type: document._type, slug, language, id, draftId: `drafts.${id}` }
    );

    return count === 0;
};
