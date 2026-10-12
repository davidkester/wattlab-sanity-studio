/**
 * Slug uniqueness scoped to the same language.
 * This allows NL "home", EN "home", and DE "home" to coexist.
 */
export const slugIsUnique = async (
    slug: string,
    context: {
        document: { _id: string; _type: string; language?: string | null };
        getClient: (opts: { apiVersion: string }) => {
            fetch: <T>(query: string, params: Record<string, unknown>) => Promise<T>;
        };
    }
) => {
    const { document, getClient } = context;
    const client = getClient({ apiVersion: '2024-01-01' });

    // Normalise the document ID so we exclude both the draft and published versions
    const id = document._id.replace(/^drafts\./, '');
    const language = document.language ?? null;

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
