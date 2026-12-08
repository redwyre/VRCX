import { computed, ref } from 'vue';
import type { ComputedRef, Ref } from 'vue';
import { toast } from 'vue-sonner';

import { groupRequest, queryRequest } from '../../../api';
import { hasGroupPermission, removeFromArray } from '../../../shared/utils';

/**
 * Composable for managing group gallery loading and display state.
 *
 * @param groupDialog - Reactive ref to the group dialog state
 * @param [deps]
 */
export function useGroupGalleries(
    groupDialog: Ref,
    deps: { t?: Function; modalStore?: any; currentUser?: Ref } = {}
): {
    isGroupGalleryLoading: Ref<boolean>;
    groupDialogGalleryCurrentName: Ref<string>;
    groupGalleryTabs: ComputedRef<any[]>;
    groupGalleryStatus: (gallery: any) => Object;
    getGroupGalleries: () => Promise<void>;
    getGroupGallery: (groupId: string, galleryId: string) => Promise<void>;
    canManageGroupGalleries: () => boolean;
    canManageGallery: (gallery: any) => boolean;
    canSubmitToGallery: (gallery: any) => boolean;
    canDeleteImage: (gallery: any, image: any) => boolean;
    createGallery: (fields: any) => Promise<boolean>;
    deleteGallery: (gallery: any) => Promise<void>;
    updateGallery: (galleryId: string, fields: any) => Promise<boolean>;
    addGalleryImage: (galleryId: string, fileId: string) => Promise<void>;
    deleteGalleryImage: (image: any) => Promise<void>;
} {
    const { t, modalStore, currentUser } = deps;
    const groupDialogGalleryCurrentName = ref('0');
    const isGroupGalleryLoading = ref(false);

    const groupGalleryTabs = computed(() =>
        (groupDialog.value?.ref?.galleries || []).map((gallery: { name: any }, index: any) => ({
            value: String(index),
            label: gallery?.name ?? ''
        }))
    );

    /**
     * @param gallery
     */
    function groupGalleryStatus(gallery: any) {
        const style: { blue?: boolean; green?: boolean; red?: boolean } = {};
        if (!(gallery as any).membersOnly) {
            style.blue = true;
        } else if (!(gallery as any).roleIdsToView) {
            style.green = true;
        } else {
            style.red = true;
        }
        return style;
    }

    /**
     * @param obj
     */
    function updateGroupDialogData(obj: any) {
        groupDialog.value = {
            ...groupDialog.value,
            ...obj
        };
    }

    async function getGroupGalleries() {
        updateGroupDialogData({ ...groupDialog.value, galleries: {} });
        groupDialogGalleryCurrentName.value = '0';
        isGroupGalleryLoading.value = true;
        const groupId = groupDialog.value.id;
        const tasks = (groupDialog.value.ref.galleries || []).map((gallery: { id: string }) =>
            getGroupGallery(groupId, gallery.id)
        );
        await Promise.allSettled(tasks);
        isGroupGalleryLoading.value = false;
    }

    /**
     * @param groupId
     * @param galleryId
     */
    async function getGroupGallery(groupId: string, galleryId: string) {
        try {
            const params = {
                groupId,
                galleryId,
                n: 100,
                offset: 0
            };
            const count = 50; // 5000 max
            for (let i = 0; i < count; i++) {
                const args = await queryRequest.fetch('groupGallery', params);
                if (args) {
                    for (const json of (args as any).json) {
                        if (groupDialog.value.id === json.groupId) {
                            if (!groupDialog.value.galleries[json.galleryId]) {
                                groupDialog.value.galleries[json.galleryId] = [];
                            }
                            groupDialog.value.galleries[json.galleryId].push(json);
                        }
                    }
                }
                params.offset += 100;
                if ((args as any).json.length < 100) {
                    break;
                }
            }
        } catch (err) {
            console.error(err);
        }
    }

    /**
     * @param roleIds
     */
    function hasAnyGroupRole(roleIds: string[] | null | undefined) {
        const myRoleIds = groupDialog.value?.ref?.myMember?.roleIds || [];
        return Boolean(roleIds?.some((roleId) => myRoleIds.includes(roleId)));
    }

    function canManageGroupGalleries() {
        return hasGroupPermission(groupDialog.value?.ref, 'group-galleries-manage');
    }

    /**
     * @param gallery
     */
    function canManageGallery(gallery: any) {
        return canManageGroupGalleries() || hasAnyGroupRole((gallery as any)?.roleIdsToManage);
    }

    /**
     * @param gallery
     */
    function canSubmitToGallery(gallery: any) {
        return canManageGallery(gallery) || hasAnyGroupRole((gallery as any)?.roleIdsToSubmit);
    }

    /**
     * @param gallery
     * @param image
     */
    function canDeleteImage(gallery: any, image: any) {
        return canManageGallery(gallery) || (image as any)?.submittedByUserId === currentUser?.value?.id;
    }

    /**
     * @param fields
     * @returns
     */
    async function createGallery(fields: {
        name: string;
        description: string;
        membersOnly: boolean;
    }): Promise<boolean> {
        const args = await groupRequest.createGroupGallery({
            groupId: groupDialog.value.id,
            ...fields
        });
        if (groupDialog.value.id !== args.params.groupId) {
            return false;
        }
        if (!groupDialog.value.ref.galleries) {
            groupDialog.value.ref.galleries = [];
        }
        groupDialog.value.ref.galleries.push(args.json);

        groupDialog.value.galleries[args.json.id] = [];
        groupDialogGalleryCurrentName.value = String(groupDialog.value.ref.galleries.length - 1);

        toast.success(t('dialog.group.gallery.created'));
        return true;
    }

    /**
     * @param gallery
     */
    async function deleteGallery(gallery: any) {
        const { ok } = await modalStore.confirm({
            description: t('confirm.delete_gallery', { name: (gallery as any).name }),

            title: t('confirm.title'),
            destructive: true
        });
        if (!ok) {
            return;
        }
        const args = await groupRequest.deleteGroupGallery({
            groupId: groupDialog.value.id,
            galleryId: (gallery as any).id
        });
        if (groupDialog.value.id !== args.params.groupId) {
            return;
        }
        removeFromArray(groupDialog.value.ref.galleries, gallery);
        delete groupDialog.value.galleries[(gallery as any).id];
        groupDialogGalleryCurrentName.value = '0';

        toast.success(t('dialog.group.gallery.deleted'));
    }

    /**
     * @param galleryId
     * @param fields
     * @returns
     */
    async function updateGallery(
        galleryId: string,
        fields: { name: string; description: string; membersOnly: boolean }
    ): Promise<boolean> {
        const args = await groupRequest.editGroupGallery({
            groupId: groupDialog.value.id,
            galleryId,
            ...fields
        });
        if (groupDialog.value.id !== args.params.groupId) {
            return false;
        }
        const gallery = groupDialog.value.ref.galleries?.find((item: { id: string }) => item.id === galleryId);
        if (gallery) {
            Object.assign(gallery, args.json);
        }

        toast.success(t('dialog.group.gallery.saved'));
        return true;
    }

    /**
     * @param galleryId
     * @param fileId
     */
    async function addGalleryImage(galleryId: string, fileId: string) {
        const args = await groupRequest.addGroupGalleryImage({
            groupId: groupDialog.value.id,
            galleryId,
            fileId
        });
        if (groupDialog.value.id !== args.params.groupId) {
            return;
        }
        if (!args.json.approved) {
            toast.success(t('dialog.group.gallery.image_pending_approval'));
            return;
        }
        if (!groupDialog.value.galleries[galleryId]) {
            groupDialog.value.galleries[galleryId] = [];
        }
        groupDialog.value.galleries[galleryId].unshift(args.json);

        toast.success(t('dialog.group.gallery.image_added'));
    }

    /**
     * @param image
     */
    async function deleteGalleryImage(image: any) {
        const { ok } = await modalStore.confirm({
            description: t('confirm.delete_gallery_image'),

            title: t('confirm.title'),
            destructive: true
        });
        if (!ok) {
            return;
        }
        const args = await groupRequest.deleteGroupGalleryImage({
            groupId: (image as any).groupId,
            galleryId: (image as any).galleryId,
            imageId: (image as any).id
        });
        if (groupDialog.value.id !== args.params.groupId) {
            return;
        }
        const images = groupDialog.value.galleries[(image as any).galleryId];
        if (images) {
            removeFromArray(images, image);
        }

        toast.success(t('dialog.group.gallery.image_deleted'));
    }

    return {
        isGroupGalleryLoading,
        groupDialogGalleryCurrentName,
        groupGalleryTabs,
        groupGalleryStatus,
        getGroupGalleries,
        getGroupGallery,
        canManageGroupGalleries,
        canManageGallery,
        canSubmitToGallery,
        canDeleteImage,
        createGallery,
        deleteGallery,
        updateGallery,
        addGalleryImage,
        deleteGalleryImage
    };
}
