import { computed } from 'vue';
import type { ComputedRef } from 'vue';

/**
 * A composable that provides key-based selection for an options map.
 * Extracts the repeated pattern of finding the current option's key from an
 * options object and selecting a new option by key.
 *
 * @param optionsMap - A static object mapping string keys to option objects
 *   (each option should have at least `value` and `name` properties).
 * @param getCurrentValue - A getter function that returns the currently
 *   selected option value (e.g., `() => userDialog.value.worldSorting`).
 * @param onSelect - Callback invoked when a new option is
 *   selected by key. Receives the full option object.
 * @returns
 */
export function useOptionKeySelect(
    optionsMap: any,
    getCurrentValue: () => any,
    onSelect: (option: any) => void
): { selectedKey: ComputedRef<string>; selectByKey: (key: string) => void } {
    const selectedKey = computed(() => {
        const current = getCurrentValue();
        const found = Object.entries(optionsMap).find(([, option]) => {
            if (option === current) {
                return true;
            }
            return (option as any)?.value === current.value || (option as any)?.name === current.name;
        });
        return found ? String(found[0]) : '';
    });

    /**
     * @param key
     */
    function selectByKey(key: string) {
        const option = (optionsMap as any)[key];
        if (!option) {
            return;
        }
        onSelect(option);
    }

    return { selectedKey, selectByKey };
}
