const whatsNewReleases = Object.freeze({
    '2026.05.03': {
        items: [
            {
                key: 'quick_search',
                icon: 'search'
            },
            {
                key: 'local_favorite_groups',
                icon: 'folder-heart'
            },
            {
                key: 'auto_status',
                icon: 'refresh-cw'
            },
            {
                key: 'right_click_menus',
                icon: 'mouse-pointer-click'
            }
        ]
    }
});

/**
 * @param version
 * @returns
 */
function normalizeReleaseVersion(version: string): string {
    const normalizedVersion = String(version || '')
        .replace(/^VRCX\s+/, '')
        .trim();
    return /^\d{4}\.\d{2}\.\d{2}$/.test(normalizedVersion) ? normalizedVersion : '';
}

/**
 * @param version
 * @returns
 */
function getWhatsNewRelease(version: string): {
    titleKey: string;
    subtitleKey: string;
    items: { key: string; icon: string; titleKey: string; descriptionKey: string }[];
} | null {
    const normalizedVersion = normalizeReleaseVersion(version);
    if (!normalizedVersion) {
        return null;
    }
    const release = whatsNewReleases[normalizedVersion as keyof typeof whatsNewReleases];
    if (!release) {
        return null;
    }

    const i18nKey = normalizedVersion.replaceAll('.', '_');
    const baseKey = `onboarding.whatsnew.releases.${i18nKey}`;
    return {
        titleKey: `${baseKey}.title`,
        subtitleKey: `${baseKey}.subtitle`,
        items: release.items.map((item: { key: string; icon: string }) => ({
            ...item,
            titleKey: `${baseKey}.items.${item.key}.title`,
            descriptionKey: `${baseKey}.items.${item.key}.description`
        }))
    };
}

/**
 * @returns
 */
function getLatestWhatsNewRelease(): {
    titleKey: string;
    subtitleKey: string;
    items: { key: string; icon: string; titleKey: string; descriptionKey: string }[];
} | null {
    const versions = Object.keys(whatsNewReleases);
    if (versions.length === 0) {
        return null;
    }
    const latestVersion = versions.sort().at(-1);

    return getWhatsNewRelease(latestVersion);
}

export { getLatestWhatsNewRelease, getWhatsNewRelease, normalizeReleaseVersion, whatsNewReleases };
