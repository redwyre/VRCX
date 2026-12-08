import { beforeEach, describe, expect, test, vi } from 'vitest';

const mockRequest = vi.fn();

const mockInvalidateQueries = vi.fn().mockResolvedValue(undefined);
const mockApplyUser = vi.fn((json) => json);

vi.mock('../../services/request', () => ({
    request: (endpoint: string, options?: any) => mockRequest(endpoint, options)
}));

vi.mock('../../stores/user', () => ({
    useUserStore: () => ({
        applyUser: (json: any) => mockApplyUser(json)
    })
}));

vi.mock('../../coordinators/userCoordinator', () => ({
    applyUser: (json: any) => mockApplyUser(json)
}));

vi.mock('../../queries', () => ({
    queryClient: {
        invalidateQueries: (filters?: any, options?: any) => mockInvalidateQueries(filters, options)
    },
    entityQueryPolicies: {
        user: {},
        avatar: {},
        world: {},
        worldCollection: {}
    }
}));

import friendRequest from '../friend';

describe('friend query sync', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    test('friend mutations invalidate active friends queries', async () => {
        mockRequest.mockResolvedValue({ ok: true });

        await friendRequest.sendFriendRequest({ userId: 'usr_1' });
        await friendRequest.cancelFriendRequest({ userId: 'usr_1' });
        await friendRequest.deleteFriend({ userId: 'usr_1' });

        expect(mockInvalidateQueries).toHaveBeenCalledTimes(3);
        expect(mockInvalidateQueries).toHaveBeenCalledWith({
            queryKey: ['friends'],
            refetchType: 'active'
        });
    });
});
