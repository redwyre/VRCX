/**
 * @param text
 * @returns  */
export function needsCsvQuotes(text: string): boolean {
    // oxlint-disable-next-line no-control-regex
    return /[\x00-\x1f,"]/.test(text);
}

/**
 * @param value
 * @returns  */
export function formatCsvField(value: any): string {
    if (value === null || typeof value === 'undefined') {
        return '';
    }
    const text = String(value);
    if (needsCsvQuotes(text)) {
        return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
}

/**
 * @param obj - The source object
 * @param fields - Property names to include
 * @returns  */
export function formatCsvRow(obj: any, fields: string[]): string {
    return fields.map((field) => formatCsvField((obj as any)?.[field])).join(',');
}
