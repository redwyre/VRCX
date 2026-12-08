import { beforeEach, describe, expect, test, vi } from 'vitest';

const mockRequest = vi.fn();

const mockInvalidateQueries = vi.fn().mockResolvedValue(undefined);
const mockRemoveQueries = vi.fn();

vi.mock('../../services/request', () => ({
    request: (endpoint: string, options?: any) => mockRequest(endpoint, options)
}));

vi.mock('../../stores', () => ({
    useUserStore: () => ({
        currentUser: { id: 'usr_me' }
    })
}));

vi.mock('../../queries', () => ({
    queryClient: {
        invalidateQueries: (filters?: any, options?: any) => mockInvalidateQueries(filters, options),
        removeQueries: (filters?: any, options?: any) => mockRemoveQueries(filters, options)
    },
    queryKeys: {
        galleryFiles: (params: any) => ['gallery', 'files', params],
        prints: (params: any) => ['gallery', 'prints', params],
        print: (printId: any) => ['gallery', 'print', printId],
        inventoryItems: (params: any) => ['inventory', 'items', params],
        userInventoryItem: (params: { userId: any; inventoryId: any }) => [
            'inventory',
            'item',
            params.userId,
            params.inventoryId
        ],
        file: (fileId: any) => ['file', fileId]
    }
}));

import miscRequest from '../misc';
import vrcPlusIconRequest from '../vrcPlusIcon';
import vrcPlusImageRequest from '../vrcPlusImage';

describe('media and inventory query sync', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    test('media mutations invalidate gallery queries and file delete removes file query', async () => {
        mockRequest.mockResolvedValue({ ok: true });

        await vrcPlusIconRequest.deleteFile('file_icon_1');
        await vrcPlusImageRequest.deletePrint('print_1');
        await vrcPlusImageRequest.uploadEmoji('img', { tag: 'emoji' });
        await miscRequest.deleteFile('file_misc_1');

        expect(mockInvalidateQueries).toHaveBeenCalledWith({
            queryKey: ['gallery'],
            refetchType: 'active'
        });
        expect(mockRemoveQueries).toHaveBeenCalledWith({
            queryKey: ['file', 'file_misc_1'],
            exact: true
        });
    });
});
