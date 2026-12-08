/**
 * Filter a game log row by search query.
 *
 * @param row
 * @param searchQuery
 * @returns  */
function gameLogSearchFilter(row: any, searchQuery: string): boolean {
    const value = searchQuery.trim().toUpperCase();
    if (!value) {
        return true;
    }
    if ((value.startsWith('WRLD_') || value.startsWith('GRP_')) && String((row as any).location).toUpperCase().includes(value)) {
        return true;
    }
    switch ((row as any).type) {
        case 'Location':
            if (String((row as any).worldName).toUpperCase().includes(value)) {
                return true;
            }
            return false;
        case 'OnPlayerJoined':
            if (String((row as any).displayName).toUpperCase().includes(value)) {
                return true;
            }
            return false;
        case 'OnPlayerLeft':
            if (String((row as any).displayName).toUpperCase().includes(value)) {
                return true;
            }
            return false;
        case 'PortalSpawn':
            if (String((row as any).displayName).toUpperCase().includes(value)) {
                return true;
            }
            if (String((row as any).worldName).toUpperCase().includes(value)) {
                return true;
            }
            return false;
        case 'Event':
            if (String((row as any).data).toUpperCase().includes(value)) {
                return true;
            }
            return false;
        case 'External':
            if (String((row as any).message).toUpperCase().includes(value)) {
                return true;
            }
            if (String((row as any).displayName).toUpperCase().includes(value)) {
                return true;
            }
            return false;
        case 'VideoPlay':
            if (String((row as any).displayName).toUpperCase().includes(value)) {
                return true;
            }
            if (String((row as any).videoName).toUpperCase().includes(value)) {
                return true;
            }
            if (String((row as any).videoUrl).toUpperCase().includes(value)) {
                return true;
            }
            return false;
        case 'StringLoad':
        case 'ImageLoad':
            if (String((row as any).resourceUrl).toUpperCase().includes(value)) {
                return true;
            }
            return false;
    }
    return true;
}

/**
 * Extract a millisecond timestamp from a game log row.
 * Handles numeric (seconds or millis), ISO string, and dayjs-parseable formats.
 *
 * @param row
 * @returns Millisecond timestamp, or 0 if unparseable
 */
function getGameLogCreatedAtTs(row: any): number {
    // dynamic import avoided — dayjs is a lightweight dep already used by the
// consumer; we import it lazily to keep the module usable without bundler
// context in tests (dayjs is a CJS/ESM dual package).
const createdAtRaw = (row as any)?.created_at ?? (row as any)?.createdAt ?? (row as any)?.dt;
    if (typeof createdAtRaw === 'number') {
        const ts = createdAtRaw > 1_000_000_000_000 ? createdAtRaw : createdAtRaw * 1000;
        return Number.isFinite(ts) ? ts : 0;
    }

    const createdAt = typeof createdAtRaw === 'string' ? createdAtRaw : '';
    // dayjs is imported at the call site (store) — here we do a simple
    // Date.parse fallback to stay dependency-free.
    const ts = Date.parse(createdAt);
    return Number.isFinite(ts) ? ts : 0;
}

/**
 * Compare two game log rows for descending sort order.
 * Primary key: created_at timestamp (newest first).
 * Secondary: rowId (highest first).
 * Tertiary: uid string (reverse lexicographic).
 *
 * @param a
 * @param b
 * @returns Negative if a should come first, positive if b first
 */
function compareGameLogRows(a: any, b: any): number {
    const aTs = getGameLogCreatedAtTs(a);
    const bTs = getGameLogCreatedAtTs(b);
    if (aTs !== bTs) {
        return bTs - aTs;
    }

    const aRowId = typeof (a as any)?.rowId === 'number' ? (a as any).rowId : 0;
    const bRowId = typeof (b as any)?.rowId === 'number' ? (b as any).rowId : 0;
    if (aRowId !== bRowId) {
        return bRowId - aRowId;
    }

    const aUid = typeof (a as any)?.uid === 'string' ? (a as any).uid : '';
    const bUid = typeof (b as any)?.uid === 'string' ? (b as any).uid : '';
    return aUid < bUid ? 1 : aUid > bUid ? -1 : 0;
}

export { gameLogSearchFilter, getGameLogCreatedAtTs, compareGameLogRows };

/**
 * Create a Location game log entry.
 *
 * @param dt
 * @param location
 * @param worldId
 * @param worldName
 * @returns  */
export function createLocationEntry(dt: string, location: string, worldId: string, worldName: string): any {
    return {
        created_at: dt,
        type: 'Location',
        location,
        worldId,
        worldName,
        groupName: '',
        time: 0
    };
}

/**
 * Create a player join or leave game log entry.
 *
 * @param type
 * @param dt
 * @param displayName
 * @param location
 * @param userId
 * @param [time]
 * @returns  */
export function createJoinLeaveEntry(type: 'OnPlayerJoined' | 'OnPlayerLeft', dt: string, displayName: string, location: string, userId: string, time: number = 0): any {
    return {
        created_at: dt,
        type,
        displayName,
        location,
        userId,
        time
    };
}

/**
 * Create a PortalSpawn game log entry.
 *
 * @param dt
 * @param location
 * @returns  */
export function createPortalSpawnEntry(dt: string, location: string): any {
    return {
        created_at: dt,
        type: 'PortalSpawn',
        location,
        displayName: '',
        userId: '',
        instanceId: '',
        worldName: ''
    };
}

/**
 * Create a resource load game log entry.
 *
 * @param rawType - 'resource-load-string' or 'resource-load-image'
 * @param dt
 * @param resourceUrl
 * @param location
 * @returns  */
export function createResourceLoadEntry(rawType: string, dt: string, resourceUrl: string, location: string): any {
    return {
        created_at: dt,
        type: rawType === 'resource-load-string' ? 'StringLoad' : 'ImageLoad',
        resourceUrl,
        location
    };
}

/**
 * Parse an API request URL for inventory info.
 * Matches: /api/1/user/{userId}/inventory/{inventoryId}
 *
 * @example
 *     // https://api.vrchat.cloud/api/1/user/usr_032383a7-748c-4fb2-94e4-bcb928e5de6b/inventory/inv_75781d65-92fe-4a80-a1ff-27ee6e843b08
 *
 * @param url
 * @returns  */
export function parseInventoryFromUrl(url: string): { userId: string; inventoryId: string } | null {
    try {
        const parsed = new URL(url);
        if (parsed.pathname.substring(0, 12) === '/api/1/user/' && parsed.pathname.includes('/inventory/inv_')) {
            const pathArray = parsed.pathname.split('/');
            const userId = pathArray[4];
            const inventoryId = pathArray[6];
            if (userId && inventoryId && inventoryId.length === 40) {
                return { userId, inventoryId };
            }
        }
    } catch {
        // invalid URL
    }
    return null;
}

/**
 * Parse an API request URL for print info.
 * Matches: /api/1/prints/{printId}
 *
 * @param url
 * @returns PrintId or null
 */
export function parsePrintFromUrl(url: string): string | null {
    try {
        const parsed = new URL(url);
        if (parsed.pathname.substring(0, 14) === '/api/1/prints/') {
            const pathArray = parsed.pathname.split('/');
            const printId = pathArray[4];
            if (printId && printId.length === 41) {
                return printId;
            }
        }
    } catch {
        // invalid URL
    }
    return null;
}
