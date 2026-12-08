/**
 * @param group - any[] of group instance refs
 * @returns The groupId, or empty string
 */
export function getGroupId(group: Array<any>): string {
    return group[0]?.group?.groupId || '';
}

/**
 * @param group - any[] of group instance refs
 * @param index - Index of the group in the list
 * @param cfg - Collapsed state config object
 * @returns Row object
 */
export function buildGroupHeaderRow(group: Array<any>, index: number, cfg: any): any {
    const groupId = getGroupId(group);
    return {
    type: 'group-header',
    key: `group-header:${groupId}`,
    groupId,
    label: group[0]?.group?.name ?? '',
    count: group.length,
    isCollapsed: Boolean((cfg as any)[groupId]?.isCollapsed),
    headerPaddingTop: index === 0 ? '0px' : '10px'
};
}

/**
 * @param ref - Group instance ref object
 * @param index - Index within the group
 * @param groupId - Parent group ID
 * @param isAgeGatedVisible - Whether age-gated instances should be visible
 * @returns Row object
 */
export function buildGroupItemRow(ref: any, index: number, groupId: string, isAgeGatedVisible: boolean): any {
    return {
    type: 'group-item',
    key: `group-item:${groupId}:${(ref as any)?.instance?.id ?? index}`,
    ownerId: (ref as any)?.instance?.ownerId ?? '',
    iconUrl: (ref as any)?.group?.iconUrl ?? '',
    name: (ref as any)?.group?.name ?? '',
    userCount: (ref as any)?.instance?.userCount ?? 0,
    capacity: (ref as any)?.instance?.capacity ?? 0,
    location: (ref as any)?.instance?.location ?? '',
    isVisible: Boolean(isAgeGatedVisible || !((ref as any)?.ageGate || (ref as any)?.location?.includes('~ageGate')))
};
}

/**
 * @param row - Row object with type property
 * @returns Estimated height in pixels
 */
export function estimateGroupRowSize(row: any): number {
    if (!row) return 44;
    if ((row as any).type === 'group-header') {
        return 30;
    }
    return 52;
}
