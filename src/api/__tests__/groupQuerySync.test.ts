import { beforeEach, describe, expect, test, vi } from 'vitest';

const mockRequest = vi.fn();

const mockInvalidateQueries = vi.fn().mockResolvedValue(undefined);
const mockApplyGroup = vi.fn((...args: any[]) => args[0]);

vi.mock('../../services/request', () => ({
    request: (endpoint: string, options?: any) => mockRequest(endpoint, options)
}));

vi.mock('../../stores', () => ({
    useGroupStore: () => ({
        applyGroup: (json: any) => mockApplyGroup(json)
    }),
    useUserStore: () => ({
        currentUser: { id: 'usr_me' }
    })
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

import groupRequest from '../group';

describe('group query sync', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    test('group mutations invalidate scoped active group queries', async () => {
        mockRequest.mockResolvedValue({ ok: true });

        await groupRequest.setGroupRepresentation('grp_1', {
            isRepresenting: true
        });
        await groupRequest.deleteGroupPost({
            groupId: 'grp_1',
            postId: 'post_1'
        });
        await groupRequest.setGroupMemberProps('usr_me', 'grp_1', {
            visibility: 'visible'
        });

        expect(mockInvalidateQueries).toHaveBeenCalledTimes(3);
        expect(mockInvalidateQueries).toHaveBeenCalledWith({
            queryKey: ['group', 'grp_1'],
            refetchType: 'active'
        });
    });
});
