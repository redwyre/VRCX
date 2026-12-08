/**
 * @param opts
 * @param opts.key - Unique key
 * @param opts.label - Display label
 * @param [opts.count] - Item count
 * @param [opts.expanded] - Whether section is expanded
 * @param [opts.headerPadding] - CSS padding
 * @param [opts.paddingBottom] - Bottom padding in px
 * @param [opts.onClick] - Click handler
 * @returns Row object
 */
export function buildToggleRow({ key, label, count = null, expanded = true, headerPadding = null, paddingBottom = null, onClick = null }: {
    key: string;
    label: string;
    count?: number | null;
    expanded?: boolean;
    headerPadding?: any;
    paddingBottom?: number | null;
    onClick?: Function | null;
}): any {
    return {
        type: 'toggle-header',
        key,
        label,
        count,
        expanded,
        headerPadding,
        paddingBottom,
        onClick
    };
}

/**
 * @param friend - Friend data object
 * @param key - Unique key
 * @param [options] - Additional options
 * @param [options.isGroupByInstance] - Whether grouped by instance
 * @param [options.paddingBottom] - Bottom padding
 * @param [options.itemStyle] - Additional style
 * @returns Row object
 */
export function buildFriendRow(friend: any, key: string, options: {
    isGroupByInstance?: boolean;
    paddingBottom?: number;
    itemStyle?: any;
} = {}): any {
    return {
        type: 'friend-item',
        key,
        friend,
        isGroupByInstance: options.isGroupByInstance,
        paddingBottom: options.paddingBottom,
        itemStyle: options.itemStyle
    };
}

/**
 * @param location - Instance location string
 * @param count - Number of friends in instance
 * @param key - Unique key
 * @returns Row object
 */
export function buildInstanceHeaderRow(location: string, count: number, key: string): any {
    return {
        type: 'instance-header',
        key,
        location,
        count,
        paddingBottom: 4
    };
}

/**
 * Estimate pixel height for a virtual row.
 *
 * @param row - Row object with type property
 * @returns Estimated height in pixels
 */
export function estimateRowSize(row: any): number {
    if (!row) {
        return 44;
    }
    if ((row as any).type === 'toggle-header') {
        return 28 + ((row as any).paddingBottom || 0);
    }
    if ((row as any).type === 'vip-subheader') {
        return 24 + ((row as any).paddingBottom || 0);
    }
    if ((row as any).type === 'instance-header') {
        return 26 + ((row as any).paddingBottom || 0);
    }
    return 52 + ((row as any).paddingBottom || 0);
}
