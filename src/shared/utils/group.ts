import { parseLocation } from './location';
import { queryRequest } from '../../api';

/**
 * @param ref
 * @param permission
 * @returns  */
function hasGroupPermission(ref: any, permission: string): boolean {
    if (
        ref &&
    (ref as any).myMember &&
    (ref as any).myMember.permissions &&
    ((ref as any).myMember.permissions.includes('*') || (ref as any).myMember.permissions.includes(permission))
    ) {
        return true;
    }
    return false;
}

/**
 * @param group
 * @returns  */
function hasGroupModerationPermission(group: any): boolean {
    return (
        hasGroupPermission(group, 'group-invites-manage') ||
        hasGroupPermission(group, 'group-moderates-manage') ||
        hasGroupPermission(group, 'group-audit-view') ||
        hasGroupPermission(group, 'group-bans-manage') ||
        hasGroupPermission(group, 'group-data-manage') ||
        hasGroupPermission(group, 'group-members-manage') ||
        hasGroupPermission(group, 'group-members-remove') ||
        hasGroupPermission(group, 'group-roles-assign') ||
        hasGroupPermission(group, 'group-roles-manage') ||
        hasGroupPermission(group, 'group-default-role-manage') ||
        hasGroupPermission(group, 'group-announcement-manage') ||
        hasGroupPermission(group, 'group-calendar-manage')
    );
}

/**
 * @param data
 * @returns  */
async function getGroupName(data: string): Promise<string> {
    if (!data) {
        return '';
    }
    let groupName = '';
    let groupId = data;
    if (!data.startsWith('grp_')) {
        const L = parseLocation(data);




        groupId = L.groupId;
        if (!L.groupId) {
            return '';
        }
    }
    try {
        const args = await queryRequest.fetch('group.dialog', {
            groupId
        });
        groupName = (args as any).ref.name;
    } catch (err) {
        console.error(err);
    }
    return groupName;
}

/**
 * Merges group member search results with matches from locally loaded members.
 * The server-side search index can lag behind recent member joins, so members
 * visible in the loaded list may be missing from API search results.
 *
 * @param results - API search results
 * @param members - Locally loaded group members
 * @param search - Current search query
 * @returns Merged, deduplicated results
 */
function mergeGroupMemberSearchResults(results: Array<any>, members: Array<any>, search: string): any[] {
    const merged = [...results];
    const seenUserIds = new Set(merged.map((member) => member.userId));
    const query = search.toLowerCase();
    for (const member of members) {
        if (!seenUserIds.has(member.userId)) {
            const displayName = (member.user?.displayName ?? '').toLowerCase();
            if (displayName.includes(query)) {
                merged.push(member);
                seenUserIds.add(member.userId);
            }
        }
    }
    return merged;
}

export { hasGroupPermission, hasGroupModerationPermission, getGroupName, mergeGroupMemberSearchResults };
