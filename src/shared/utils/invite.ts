import { parseLocation } from './location';

/**
 * @param location
 * @param deps
 * @param deps.currentUserId - Current user's id
 * @param deps.lastLocationStr - Last location string from location store
 * @param deps.cachedInstances - Instance cache map
 * @returns  */
function checkCanInvite(
    location: string,
    deps: {
        currentUserId: string;
        lastLocationStr: string;

        cachedInstances: Map<string, any>;
    }
): boolean {
    if (!location) {
        return false;
    }
    const L = parseLocation(location);
    const instance = deps.cachedInstances?.get(location);
    if (instance?.closedAt) {
        return false;
    }
    if (L.accessType === 'public' || L.accessType === 'group' || L.userId === deps.currentUserId) {
        return true;
    }
    if (L.accessType === 'invite' || L.accessType === 'friends') {
        return false;
    }
    if (deps.lastLocationStr === location) {
        return true;
    }
    return false;
}

/**
 * @param location
 * @param deps
 * @param deps.currentUserId - Current user's id
 * @param deps.cachedInstances - Instance cache map
 * @param deps.friends - Friends map
 * @returns  */
function checkCanInviteSelf(
    location: string,
    deps: {
        currentUserId: string;

        cachedInstances: Map<string, any>;

        friends: Map<string, any>;
    }
): boolean {
    if (!location) {
        return false;
    }
    const L = parseLocation(location);
    const instance = deps.cachedInstances?.get(location);
    if (instance?.closedAt) {
        return false;
    }
    if (L.userId === deps.currentUserId) {
        return true;
    }
    if (L.accessType === 'friends' && !deps.friends?.has(L.userId)) {
        return false;
    }
    return true;
}

export { checkCanInvite, checkCanInviteSelf };
