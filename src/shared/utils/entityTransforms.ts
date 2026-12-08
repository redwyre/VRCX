import { replaceBioSymbols } from './base/string';
import type { FavoriteGroup } from 'vrchat';
import type { Json, VrcxFavorite } from '@/types/vrcx';

/**
 * Sanitize arbitrary entity JSON fields via replaceBioSymbols.
 *
 * @param json - Raw API response
 * @param fields - Field names to sanitize
 * @returns The mutated json
 */
export function sanitizeEntityJson(json: any, fields: string[]): any {
    for (const field of fields) {
        if ((json as any)[field]) {
            (json as any)[field] = replaceBioSymbols((json as any)[field]);
        }
    }
    return json;
}

/**
 * Build a default favorite group ref from JSON data.
 *
 * @param json
 * @returns  */

export function createDefaultFavoriteGroupRef(json: Partial<Json<FavoriteGroup>>): Json<FavoriteGroup> {
    return {
        id: '',
        ownerId: '',
        ownerDisplayName: '',
        name: '',
        displayName: '',
        type: '',
        visibility: '',
        tags: [],
        ...json
    } as Json<FavoriteGroup>;
}

/**
 * Build a default cached favorite ref from JSON data.
 * Computes $groupKey from type and first tag.
 *
 * @param json
 * @returns  */

export function createDefaultFavoriteCachedRef(json: Partial<VrcxFavorite>): VrcxFavorite {
    const ref = {
        id: '',
        type: '',
        favoriteId: '',
        tags: [],
        // VRCX
        $groupKey: '',
        //
        ...json
    } as VrcxFavorite;
    ref.$groupKey = `${ref.type}:${String(ref.tags[0])}`;
    return ref;
}
