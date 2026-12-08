import { watch } from 'vue';

import { useSearchIndexStore } from '../stores/searchIndex';
import { watchState } from '../services/watchState';

/**
 * @param ctx
 */
export function syncFriendSearchIndex(ctx: any) {
    useSearchIndexStore().syncFriend(ctx);
}

/**
 * @param id
 */
export function removeFriendSearchIndex(id: string) {
    useSearchIndexStore().removeFriend(id);
}

export function clearFriendSearchIndex() {
    useSearchIndexStore().clearFriends();
}

/**
 * @param ref
 */
export function syncAvatarSearchIndex(ref: any) {
    useSearchIndexStore().upsertAvatar(ref);
}

/**
 * @param id
 */
export function removeAvatarSearchIndex(id: string) {
    useSearchIndexStore().removeAvatar(id);
}

export function clearAvatarSearchIndex() {
    useSearchIndexStore().clearAvatars();
}

/**
 * @param ref
 */
export function syncWorldSearchIndex(ref: any) {
    useSearchIndexStore().upsertWorld(ref);
}

/**
 * @param id
 */
export function removeWorldSearchIndex(id: string) {
    useSearchIndexStore().removeWorld(id);
}

export function clearWorldSearchIndex() {
    useSearchIndexStore().clearWorlds();
}

/**
 * @param ref
 */
export function syncGroupSearchIndex(ref: any) {
    useSearchIndexStore().upsertGroup(ref);
}

/**
 * @param id
 */
export function removeGroupSearchIndex(id: string) {
    useSearchIndexStore().removeGroup(id);
}

export function clearGroupSearchIndex() {
    useSearchIndexStore().clearGroups();
}

export function rebuildFavoriteSearchIndex() {
    useSearchIndexStore().rebuildFavoritesFromStore();
}

export function clearFavoriteSearchIndex() {
    useSearchIndexStore().clearFavorites();
}

/**
 * Registers a single login-state watcher that clears the entire search index
 * on every login/logout transition, so individual stores don't need to.
 */
export function resetSearchIndexOnLogin() {
    const searchIndexStore = useSearchIndexStore();
    watch(
        () => watchState.isLoggedIn,
        () => {
            searchIndexStore.clearFriends();
            searchIndexStore.clearAvatars();
            searchIndexStore.clearWorlds();
            searchIndexStore.clearGroups();
            searchIndexStore.clearFavorites();
        },
        { flush: 'sync' }
    );
}
