import dayjs from 'dayjs';

const FRIEND_TYPES = new Set([
    'friendRequest',
    'ignoredFriendRequest',
    'invite',
    'requestInvite',
    'inviteResponse',
    'requestInviteResponse',
    'boop'
]);
const GROUP_TYPES_PREFIX = ['group.', 'moderation.'];
const GROUP_EXACT_TYPES = new Set(['groupChange', 'event.announcement']);

/**
 * Determine the category of a notification type.
 *
 * @param type
 * @returns  */
function getNotificationCategory(type: string): 'friend' | 'group' | 'other' {
    if (!type) return 'other';
    if (FRIEND_TYPES.has(type)) return 'friend';
    if (GROUP_EXACT_TYPES.has(type) || GROUP_TYPES_PREFIX.some((p) => type.startsWith(p))) return 'group';
    return 'other';
}

/**
 * Extract a millisecond timestamp from a notification object.
 *
 * @param n - A notification with created_at or createdAt field
 * @returns  */
function getNotificationTs(n: any): number {
    const raw = (n as any).created_at ?? (n as any).createdAt;
    if (typeof raw === 'number') return raw > 1e12 ? raw : raw * 1000;
    const ts = dayjs(raw).valueOf();
    return Number.isFinite(ts) ? ts : 0;
}

export { FRIEND_TYPES, GROUP_TYPES_PREFIX, GROUP_EXACT_TYPES, getNotificationCategory, getNotificationTs };
