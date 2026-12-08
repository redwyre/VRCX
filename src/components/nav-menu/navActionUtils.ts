/**
 * @param entry
 * @returns 
 */
export function isNavEntryActionable(entry: any | null | undefined): boolean {
    return Boolean((entry as any)?.routeName || (entry as any)?.action || (entry as any)?.path);
}

/**
 * @param router
 * @param routeName
 * @param routeParams
 */
export function navigateToRoute(router: any, routeName: string, routeParams: any | undefined = undefined) {
    if (!routeName) {
        return;
    }

    if (routeParams) {
        (router as any).push({ name: routeName, params: routeParams });
        return;
    }

    (router as any).push({ name: routeName });
}

/**
 * @param entry
 * @param deps
 * @param deps.router
 * @param deps.directAccessPaste
 */
export function triggerNavEntryAction(entry: any | null | undefined, { router, directAccessPaste }: {
    router: any;
    directAccessPaste: Function;
}) {
    if (!entry) {
        return;
    }

    if ((entry as any).action === 'direct-access') {
        directAccessPaste();
        return;
    }

    if ((entry as any).action && typeof (entry as any).action === 'object') {
        return (entry as any).action;
    }

    if ((entry as any).routeName) {
        navigateToRoute(router, (entry as any).routeName, (entry as any).routeParams);
        return;
    }

    if ((entry as any).path) {
        (router as any).push((entry as any).path);
    }
}
