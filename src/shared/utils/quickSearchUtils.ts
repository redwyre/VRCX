import { localeIncludes } from './base/string';
import removeConfusables, { removeWhitespace } from '../../services/confusables';

/**
 * Tests whether a name matches a query using locale-aware comparison.
 * Handles confusable-character normalization and whitespace stripping.
 *
 * @param name - The display name to test
 * @param query - The raw user query (may contain whitespace)
 * @param comparer - Locale collator for comparison
 * @returns
 */
export function matchName(name: string, query: string, comparer: Intl.Collator): boolean {
    if (!name || !query) {
        return false;
    }
    const cleanQuery = removeWhitespace(query);
    if (!cleanQuery) {
        return false;
    }
    const cleanName = removeConfusables(name);
    if (localeIncludes(cleanName, cleanQuery, comparer)) {
        return true;
    }
    // Also check raw name for users searching with special characters
    return localeIncludes(name, cleanQuery, comparer);
}

/**
 * Check whether a query starts the name (for prioritizing prefix matches).
 *
 * @param name
 * @param query
 * @param comparer
 * @returns
 */
export function isPrefixMatch(name: string, query: string, comparer: Intl.Collator): boolean {
    if (!name || !query) {
        return false;
    }
    const cleanQuery = removeWhitespace(query);
    if (!cleanQuery) {
        return false;
    }
    return comparer.compare(name.substring(0, cleanQuery.length), cleanQuery) === 0;
}

/**
 * Search friends from the friends Map.
 *
 * @param query
 * @param friends - FriendStore.friends Map
 * @param comparer
 * @param [limit]
 * @returns
 */

export function searchFriends(
    query: string,
    friends: Map<string, any>,
    comparer: Intl.Collator,
    limit: number = 10
): {
    id: string;
    name: string;
    type: string;
    imageUrl: string;
    memo: string;
    note: string;
    matchedField: string | null;
    ref: any;
}[] {
    if (!query || !friends) {
        return [];
    }
    const results = [];
    for (const ctx of friends.values()) {
        if (typeof ctx.ref === 'undefined') {
            continue;
        }
        let match = matchName(ctx.name, query, comparer);
        let matchedField = match ? 'name' : null;
        // Include memo and note matching for friends (with raw query for spaces)
        if (!match && ctx.ref.$memo && query.length >= 2) {
            match = localeIncludes(ctx.ref.$memo, query, comparer);
            if (match) matchedField = 'memo';
        }
        if (!match && ctx.ref.note && query.length >= 2) {
            match = localeIncludes(ctx.ref.note, query, comparer);
            if (match) matchedField = 'note';
        }
        if (match) {
            results.push({
                id: ctx.id,
                name: ctx.name,
                type: 'friend',
                imageUrl: ctx.ref.currentAvatarThumbnailImageUrl,
                memo: ctx.ref.$memo || '',
                note: ctx.ref.note || '',
                matchedField,
                ref: ctx.ref
            });
        }
    }
    // Sort: prefix matches first, then alphabetically
    results.sort((a, b) => {
        const aPrefix = isPrefixMatch(a.name, query, comparer);
        const bPrefix = isPrefixMatch(b.name, query, comparer);
        if (aPrefix && !bPrefix) return -1;
        if (bPrefix && !aPrefix) return 1;
        return comparer.compare(a.name, b.name);
    });
    if (results.length > limit) {
        results.length = limit;
    }
    return results;
}

/**
 * Search avatars from a Map (cachedAvatars or favorite avatars).
 *
 * @param query
 * @param avatarMap
 * @param comparer
 * @param [authorId] - If provided, only match avatars by this author
 * @param [limit]
 * @returns
 */

export function searchAvatars(
    query: string,
    avatarMap: Map<string, any>,
    comparer: Intl.Collator,
    authorId: string | null = null,
    limit: number = 10
): { id: string; name: string; type: string; imageUrl: string }[] {
    if (!query || !avatarMap) {
        return [];
    }
    const results = [];
    for (const ref of avatarMap.values()) {
        if (!ref || !ref.name) {
            continue;
        }
        if (authorId && ref.authorId !== authorId) {
            continue;
        }
        if (matchName(ref.name, query, comparer)) {
            results.push({
                id: ref.id,
                name: ref.name,
                type: 'avatar',
                imageUrl: ref.thumbnailImageUrl || ref.imageUrl
            });
        }
    }
    results.sort((a, b) => {
        const aPrefix = isPrefixMatch(a.name, query, comparer);
        const bPrefix = isPrefixMatch(b.name, query, comparer);
        if (aPrefix && !bPrefix) return -1;
        if (bPrefix && !aPrefix) return 1;
        return comparer.compare(a.name, b.name);
    });
    if (results.length > limit) {
        results.length = limit;
    }
    return results;
}

/**
 * Search worlds from a Map (cachedWorlds or favorite worlds).
 *
 * @param query
 * @param worldMap
 * @param comparer
 * @param [ownerId] - If provided, only match worlds owned by this user
 * @param [limit]
 * @returns
 */

export function searchWorlds(
    query: string,
    worldMap: Map<string, any>,
    comparer: Intl.Collator,
    ownerId: string | null = null,
    limit: number = 10
): { id: string; name: string; type: string; imageUrl: string }[] {
    if (!query || !worldMap) {
        return [];
    }
    const results = [];
    for (const ref of worldMap.values()) {
        if (!ref || !ref.name) {
            continue;
        }
        if (ownerId && ref.authorId !== ownerId) {
            continue;
        }
        if (matchName(ref.name, query, comparer)) {
            results.push({
                id: ref.id,
                name: ref.name,
                type: 'world',
                imageUrl: ref.thumbnailImageUrl || ref.imageUrl
            });
        }
    }
    results.sort((a, b) => {
        const aPrefix = isPrefixMatch(a.name, query, comparer);
        const bPrefix = isPrefixMatch(b.name, query, comparer);
        if (aPrefix && !bPrefix) return -1;
        if (bPrefix && !aPrefix) return 1;
        return comparer.compare(a.name, b.name);
    });
    if (results.length > limit) {
        results.length = limit;
    }
    return results;
}

/**
 * Search groups from a Map (currentUserGroups).
 *
 * @param query
 * @param groupMap
 * @param comparer
 * @param [ownerId] - If provided, only match groups owned by this user
 * @param [limit]
 * @returns
 */

export function searchGroups(
    query: string,
    groupMap: Map<string, any>,
    comparer: Intl.Collator,
    ownerId: string | null = null,
    limit: number = 10
): { id: string; name: string; type: string; imageUrl: string }[] {
    if (!query || !groupMap) {
        return [];
    }
    const results = [];
    for (const ref of groupMap.values()) {
        if (!ref || !ref.name) {
            continue;
        }
        if (ownerId && ref.ownerId !== ownerId) {
            continue;
        }
        if (matchName(ref.name, query, comparer)) {
            results.push({
                id: ref.id,
                name: ref.name,
                type: 'group',
                imageUrl: ref.iconUrl || ref.bannerUrl
            });
        }
    }
    results.sort((a, b) => {
        const aPrefix = isPrefixMatch(a.name, query, comparer);
        const bPrefix = isPrefixMatch(b.name, query, comparer);
        if (aPrefix && !bPrefix) return -1;
        if (bPrefix && !aPrefix) return 1;
        return comparer.compare(a.name, b.name);
    });
    if (results.length > limit) {
        results.length = limit;
    }
    return results;
}

/**
 * Search favorite avatars from the favoriteStore array.
 *
 * @param query
 * @param favoriteAvatars - FavoriteStore.favoriteAvatars array of { name, ref }
 * @param comparer
 * @param [limit]
 * @returns
 */
export function searchFavoriteAvatars(
    query: string,
    favoriteAvatars: Array<any>,
    comparer: Intl.Collator,
    limit: number = 10
): { id: string; name: string; type: string; imageUrl: string }[] {
    if (!query || !favoriteAvatars) {
        return [];
    }
    const results = [];
    for (const ctx of favoriteAvatars) {
        if (!ctx?.ref?.name) {
            continue;
        }
        if (matchName(ctx.ref.name, query, comparer)) {
            results.push({
                id: ctx.ref.id,
                name: ctx.ref.name,
                type: 'avatar',
                imageUrl: ctx.ref.thumbnailImageUrl || ctx.ref.imageUrl
            });
        }
    }
    results.sort((a, b) => {
        const aPrefix = isPrefixMatch(a.name, query, comparer);
        const bPrefix = isPrefixMatch(b.name, query, comparer);
        if (aPrefix && !bPrefix) return -1;
        if (bPrefix && !aPrefix) return 1;
        return comparer.compare(a.name, b.name);
    });
    if (results.length > limit) {
        results.length = limit;
    }
    return results;
}

/**
 * Search favorite worlds from the favoriteStore array.
 *
 * @param query
 * @param favoriteWorlds - FavoriteStore.favoriteWorlds array of { name, ref }
 * @param comparer
 * @param [limit]
 * @returns
 */
export function searchFavoriteWorlds(
    query: string,
    favoriteWorlds: Array<any>,
    comparer: Intl.Collator,
    limit: number = 10
): { id: string; name: string; type: string; imageUrl: string }[] {
    if (!query || !favoriteWorlds) {
        return [];
    }
    const results = [];
    for (const ctx of favoriteWorlds) {
        if (!ctx?.ref?.name) {
            continue;
        }
        if (matchName(ctx.ref.name, query, comparer)) {
            results.push({
                id: ctx.ref.id,
                name: ctx.ref.name,
                type: 'world',
                imageUrl: ctx.ref.thumbnailImageUrl || ctx.ref.imageUrl
            });
        }
    }
    results.sort((a, b) => {
        const aPrefix = isPrefixMatch(a.name, query, comparer);
        const bPrefix = isPrefixMatch(b.name, query, comparer);
        if (aPrefix && !bPrefix) return -1;
        if (bPrefix && !aPrefix) return 1;
        return comparer.compare(a.name, b.name);
    });
    if (results.length > limit) {
        results.length = limit;
    }
    return results;
}
