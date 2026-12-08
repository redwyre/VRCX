/**
 * @param stored - Stored favorite groups selection
 * @param allKeys - All available group keys
 * @returns Resolved group keys
 */
export function resolveFavoriteGroups(stored: string[], allKeys: string[]): string[] {
    if (stored.length === 0) {
        return allKeys;
    }
    return stored;
}

/**
 * @param value - New selection value
 * @param allKeys - All available group keys
 * @returns Value to store
 */
export function normalizeFavoriteGroupsChange(value: string[] | null, allKeys: string[]): string[] {
    if (!value || value.length === 0) {
        return [];
    }
    if (value.length >= allKeys.length && allKeys.every((k) => value.includes(k))) {
        return [];
    }
    return value;
}
