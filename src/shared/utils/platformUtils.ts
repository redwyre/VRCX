import type { UnityPackage } from 'vrchat';

/**
 * @param unityPackages
 * @returns  */
function getAvailablePlatforms(unityPackages: unknown): { isPC: boolean; isQuest: boolean; isIos: boolean } {
    let isPC = false;
    let isQuest = false;
    let isIos = false;
    if (Array.isArray(unityPackages)) {
        for (const unityPackage of unityPackages as UnityPackage[]) {
            if (unityPackage.variant && unityPackage.variant !== 'standard' && unityPackage.variant !== 'security') {
                continue;
            }
            if (unityPackage.platform === 'standalonewindows') {
                isPC = true;
            } else if (unityPackage.platform === 'android') {
                isQuest = true;
            } else if (unityPackage.platform === 'ios') {
                isIos = true;
            }
        }
    }
    return { isPC, isQuest, isIos };
}

export { getAvailablePlatforms };
