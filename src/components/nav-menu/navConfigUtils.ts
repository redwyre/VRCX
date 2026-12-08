import dayjs from 'dayjs';

import { isToolNavKey } from '../../shared/constants';
import { collectLayoutKeys } from './navLayoutHelpers';

export const NAV_CONFIG_KEY = 'VRCX_customNavMenuLayoutList';

export function generateNavFolderId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return `nav-folder-${crypto.randomUUID()}`;
    }

    return `nav-folder-${dayjs().toISOString()}-${Math.random().toString().slice(2, 4)}`;
}

export function createNavDefinitionMap(definitions = []) {
    const map = new Map();
    definitions.forEach((definition) => {
        if ((definition as any)?.key) {
            map.set((definition as any).key, definition);
        }
    });
    return map;
}

export function buildNavDefinitionsForLayout(
    baseDefinitions = [],
    dashboardDefinitions = [],
    layout = [],
    hiddenKeys = []
) {
    const keysInLayout = collectLayoutKeys(layout);
    const hiddenSet = new Set(Array.isArray(hiddenKeys) ? hiddenKeys : []);
    const visibleBaseDefinitions = baseDefinitions.filter((definition) => !isToolNavKey((definition as any).key) || keysInLayout.has((definition as any).key));




    const visibleDashboardDefinitions = dashboardDefinitions.filter((definition) => keysInLayout.has((definition as any).key) || hiddenSet.has((definition as any).key));

    return [...visibleBaseDefinitions, ...visibleDashboardDefinitions];
}

/**
 * @param repository
 * @param fallbackLayout
 * @param config
 * @param config.configKey
 * @param config.filterHiddenKey
 * @returns  */
export async function loadStoredNavConfig(
    repository: any, fallbackLayout: any, { configKey = NAV_CONFIG_KEY, filterHiddenKey = (_key) => true }: {
    configKey: string;
    filterHiddenKey: (key: string) => boolean;
}
): Promise<{ layout: any; hiddenKeys: any[] }> {
    let layout = fallbackLayout;
    let hiddenKeys: any = [];

    const storedValue = await repository.getString(configKey);
    if (!storedValue) {
        return { layout, hiddenKeys };
    }

    try {
        const parsed = JSON.parse(storedValue);
        if (Array.isArray(parsed)) {
            layout = parsed;
        } else if (Array.isArray(parsed?.layout)) {
            layout = parsed.layout;
            hiddenKeys = Array.isArray(parsed.hiddenKeys) ? parsed.hiddenKeys.filter(filterHiddenKey) : [];
        }
    } catch {
        // keep defaults
    }

    return { layout, hiddenKeys };
}
