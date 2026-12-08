import { nextTick, ref } from 'vue';

/**
 * @param options
 * @returns  */
export function useFavoritesLocalGroups(options: { createGroup?: Function; selectGroup?: Function; } = {}): any {
    const { createGroup, selectGroup = () => true } = options;

    const isCreatingLocalGroup = ref(false);
    const newLocalGroupName = ref('');
    const newLocalGroupInput = ref(null);

    /**
     * @returns      */
    function startLocalGroupCreation(): void {
        if (isCreatingLocalGroup.value) {
            return;
        }
        isCreatingLocalGroup.value = true;
        newLocalGroupName.value = '';
        nextTick(() => {
            const el = (newLocalGroupInput.value as any)?.$el ?? newLocalGroupInput.value;
            el?.focus?.();
        });
    }

    /**
     * @returns      */
    function cancelLocalGroupCreation(): void {
        isCreatingLocalGroup.value = false;
        newLocalGroupName.value = '';
    }

    /**
     * @returns      */
    function handleLocalGroupCreationConfirm(): void {
        const name = newLocalGroupName.value.trim();
        if (!name) {
            cancelLocalGroupCreation();
            return;
        }
        createGroup?.(name);
        cancelLocalGroupCreation();
        nextTick(() => {
            selectGroup('local', name, { userInitiated: true });
        });
    }

    return {
        isCreatingLocalGroup,
        newLocalGroupName,
        newLocalGroupInput,
        startLocalGroupCreation,
        cancelLocalGroupCreation,
        handleLocalGroupCreationConfirm
    };
}
