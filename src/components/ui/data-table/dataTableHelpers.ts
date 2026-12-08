/**
 * Pure helper functions for DataTableLayout.
 * Extracted for testability.
 */

/**
 * @param col - TanStack column instance
 * @returns  */
export function isSpacer(col: any): boolean {
    return (col as any)?.id === '__spacer';
}

/**
 * @param col - TanStack column instance
 * @returns  */
export function isStretch(col: any): boolean {
    return !!(col as any)?.columnDef?.meta?.stretch;
}

/**
 * Resolves a column's display label for the visibility menu.
 * Supports both string and function labels (for lazy i18n).
 *
 * @param col - TanStack column instance
 * @returns  */
export function resolveHeaderLabel(col: any): string {
    const label = (col as any)?.columnDef?.meta?.label;
    if (typeof label === 'function') return label();
    return label ?? (col as any)?.id ?? '';
}

/**
 * Filters columns to determine which are toggleable in the visibility menu.
 *
 * @param cols - any[] of TanStack column instances
 * @returns  */
export function getToggleableColumns(cols: Array<any>): any[] {
    if (!Array.isArray(cols)) return [];
    return cols.filter((col) => {
        if (isSpacer(col)) return false;
        if (col.columnDef?.meta?.disableVisibilityToggle) return false;
        if (!col.columnDef?.meta?.label) return false;
        return true;
    });
}

/**
 * Computes the style object for a column's <col> element.
 *
 * @param col - TanStack column instance
 * @returns  */
export function getColStyle(col: any): any | null {
    if (isSpacer(col)) return { width: '0px' };
    if (isStretch(col)) return null;

    const size = (col as any)?.getSize?.();
    if (!Number.isFinite(size)) return null;
    return { width: `${size}px` };
}

/**
 * Determines if a header can be reordered via drag-and-drop.
 *
 * @param header - TanStack header instance
 * @param getPinnedState - Function to check if column is pinned
 * @returns  */

export function isReorderable(header: any, getPinnedState: Function): boolean {
    const col = (header as any)?.column;
    if (!col) return false;
    if (isSpacer(col)) return false;
    if (!col.columnDef?.meta?.label) return false;
    if (getPinnedState?.(col)) return false;
    if (col.columnDef?.meta?.disableReorder) return false;
    return true;
}
