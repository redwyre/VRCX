/**
 * Generic resolver for user/world/group references.
 * Normalises the input, optionally fetches the display name if missing.
 *
 * @param input
 * @param opts
 * @param opts.emptyDefault - Value to return when input is falsy
 * @param opts.idAlias - Alternative id key on input (e.g. 'userId')
 * @param opts.nameKey - Name property key (e.g. 'displayName' or 'name')
 * @param opts.fetchFn - Fetch function
 * @returns  */
async function resolveRef(input: string | object | null | undefined, { emptyDefault, idAlias, nameKey, fetchFn }: {
    emptyDefault: any;
    idAlias: string;
    nameKey: string;
    fetchFn: (id: string) => Promise<{ ref: any; }>;
}): Promise<object> {
    if (!input) {
        return emptyDefault;
    }
    if (typeof input === 'string') {
        input = { id: input, [nameKey]: '' };
    }
    const id = (input as any).id || (input as any)[idAlias] || '';
    let name = (input as any)[nameKey] || '';
    if (id && !name) {
        try {
            const args = await fetchFn(id);
            name = (args?.ref as any)?.[nameKey] || name;
            return { ...args.ref, id, [nameKey]: name };
        } catch {
            return { ...input, id, [nameKey]: name };
        }
    }
    return { ...input, id, [nameKey]: name };
}

export { resolveRef };
