import { moveArrayItem } from './base/array';

/**
 * Keep valid saved group IDs in their existing order, then append groups that
 * are not present in the saved VRChat registry value.
 *
 * @param order
 * @param groupIds
 * @returns  */
export function normalizeGroupOrder(order: string[], groupIds: string[]): string[] {
    const validGroupIds = new Set(groupIds);
    const seen = new Set();
    const normalized = [];

    for (const groupId of order) {
        if (validGroupIds.has(groupId) && !seen.has(groupId)) {
            normalized.push(groupId);
            seen.add(groupId);
        }
    }
    for (const groupId of groupIds) {
        if (!seen.has(groupId)) {
            normalized.push(groupId);
            seen.add(groupId);
        }
    }

    return normalized;
}

/**
 * @param order
 * @param groupId
 * @param toIndex
 * @returns  */
export function moveGroupInOrder(order: string[], groupId: string, toIndex: number): boolean {
    const fromIndex = order.indexOf(groupId);
    if (fromIndex === -1 || toIndex < 0 || toIndex >= order.length || fromIndex === toIndex) {
        return false;
    }

    moveArrayItem(order, fromIndex, toIndex);
    return true;
}
