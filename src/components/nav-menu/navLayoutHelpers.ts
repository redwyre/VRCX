import { isNavEntryActionable } from './navActionUtils';

const DEFAULT_FOLDER_ICON = 'ri-folder-line';

/**
 * @param layout
 * @returns  */
export function collectLayoutKeys(layout: Array<any>): Set<string> {
    const keys = new Set<string>();
    if (!Array.isArray(layout)) {
        return keys;
    }

    layout.forEach((entry) => {
        if (entry?.type === 'item' && entry.key) {
            keys.add(entry.key);
            return;
        }

        if (entry?.type === 'folder' && Array.isArray(entry.items)) {
            entry.items.forEach((key: string) => {
                if (key) {
                    keys.add(key);
                }
            });
        }
    });

    return keys;
}

/**
 * @param layout
 * @param navDefinitionMap
 * @param t
 * @returns  */
export function buildMenuItems(layout: Array<any>, navDefinitionMap: Map<string, any>, t: Function): any[] {
    const items: { index: any; icon: any; title: any; titleIsCustom: boolean; children?: any; action?: string }[] = [];

    layout.forEach((entry) => {
        if (entry.type === 'item') {
            const definition = navDefinitionMap.get(entry.key);
            if (!definition) {
                return;
            }

            items.push({
                ...definition,
                index: definition.key,
                title: definition.tooltip || definition.labelKey,
                titleIsCustom: Boolean(definition.isDashboard)
            });
            return;
        }

        if (entry.type === 'folder') {
            const folderDefinitions = (entry.items || [])
                .map((key: string) => navDefinitionMap.get(key))
                .filter(Boolean);
            if (folderDefinitions.length === 0) {
                return;
            }

            items.push({
                index: entry.id,
                icon: entry.icon || DEFAULT_FOLDER_ICON,
                title: entry.name?.trim() || t('nav_menu.custom_nav.folder_name_placeholder'),
                titleIsCustom: true,
                children: folderDefinitions.map(
                    (definition: {
                        labelKey: any;
                        routeName: any;
                        routeParams: any;
                        key: any;
                        icon: any;
                        action: any;
                        path: any;
                        isDashboard: any;
                    }) => ({
                        label: definition.labelKey,
                        routeName: definition.routeName,
                        routeParams: definition.routeParams,
                        index: definition.key,
                        icon: definition.icon,
                        action: definition.action,
                        path: definition.path,
                        titleIsCustom: Boolean(definition.isDashboard)
                    })
                )
            });
        }
    });

    return items;
}

/**
 * @param layout
 * @param navDefinitionMap
 * @returns  */
export function findFirstNavEntry(layout: Array<any>, navDefinitionMap: Map<string, any>): any | null {
    for (const entry of layout) {
        if (entry.type === 'item') {
            const definition = navDefinitionMap.get(entry.key);
            if (isNavEntryActionable(definition)) {
                return definition;
            }
        }

        if (entry.type === 'folder' && entry.items?.length) {
            const definition = entry.items
                .map((key: string) => navDefinitionMap.get(key))
                .find((def: any | null | undefined) => isNavEntryActionable(def));
            if (definition) {
                return definition;
            }
        }
    }

    return null;
}

/**
 * @param layout
 * @param navDefinitionMap
 * @returns  */
export function findFirstNavKey(layout: Array<any>, navDefinitionMap: Map<string, any>): string | null {
    const entry = findFirstNavEntry(layout, navDefinitionMap);
    return entry?.key || null;
}
