import { beforeEach, describe, expect, test, vi } from 'vitest';

const mockFetchWithEntityPolicy = vi.fn();
const mockGetUser = vi.fn();
const mockGetWorlds = vi.fn();
const mockGetGroupCalendar = vi.fn();

vi.mock('../../queries', () => ({
    queryClient: {
        invalidateQueries: vi.fn().mockResolvedValue(undefined)
    },
    entityQueryPolicies: {
        user: {
            staleTime: 20000,
            gcTime: 90000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        worldCollection: {
            staleTime: 60000,
            gcTime: 300000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        groupCollection: {
            staleTime: 60000,
            gcTime: 300000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        groupCalendarCollection: {
            staleTime: 120000,
            gcTime: 600000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        groupFollowingCalendarCollection: {
            staleTime: 60000,
            gcTime: 300000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        groupFeaturedCalendarCollection: {
            staleTime: 300000,
            gcTime: 900000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        groupCalendarEvent: {
            staleTime: 120000,
            gcTime: 600000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        avatar: {
            staleTime: 60000,
            gcTime: 300000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        avatarCollection: {
            staleTime: 60000,
            gcTime: 300000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        avatarGallery: {
            staleTime: 30000,
            gcTime: 120000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        world: {
            staleTime: 60000,
            gcTime: 300000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        group: {
            staleTime: 60000,
            gcTime: 300000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        friendList: {
            staleTime: 20000,
            gcTime: 90000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        favoriteCollection: {
            staleTime: 60000,
            gcTime: 300000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        galleryCollection: {
            staleTime: 60000,
            gcTime: 300000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        inventoryCollection: {
            staleTime: 20000,
            gcTime: 120000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        inventoryObject: {
            staleTime: 60000,
            gcTime: 300000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        fileAnalysis: {
            staleTime: 120000,
            gcTime: 600000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        worldPersistData: {
            staleTime: 120000,
            gcTime: 600000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        mutualCounts: {
            staleTime: 120000,
            gcTime: 600000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        visits: {
            staleTime: 300000,
            gcTime: 900000,
            retry: 1,
            refetchOnWindowFocus: false
        },
        fileObject: {
            staleTime: 60000,
            gcTime: 300000,
            retry: 1,
            refetchOnWindowFocus: false
        }
    },
    fetchWithEntityPolicy: (args: { queryKey: unknown[]; policy: any; queryFn: any; label: any }) => mockFetchWithEntityPolicy(args),
    queryKeys: {
        user: (userId: any) => ['user', userId],
        avatars: (params: any) => ['avatar', 'list', params],
        worldsByUser: (params: { userId: any; }) => ['worlds', 'user', params.userId, params],
        groupCalendar: (groupId: any) => ['group', groupId, 'calendar'],
        groupCalendars: (params: any) => ['group', 'calendar', params],
        followingGroupCalendars: (params: any) => ['group', 'calendar', 'following', params],
        featuredGroupCalendars: (params: any) => ['group', 'calendar', 'featured', params],
        avatar: (avatarId: any) => ['avatar', avatarId],
        world: (worldId: any) => ['world', worldId],
        group: (groupId: any, includeRoles: any) => ['group', groupId, Boolean(includeRoles)],
        groupPosts: (params: { groupId: any; }) => ['group', params.groupId, 'posts', params],
        groupMember: (params: { groupId: any; userId: any; }) => ['group', params.groupId, 'member', params.userId],
        groupMembers: (params: { groupId: any; }) => ['group', params.groupId, 'members', params],
        groupGallery: (params: { groupId: any; galleryId: any; }) => ['group', params.groupId, 'gallery', params.galleryId, params],
        groupCalendarEvent: (params: { groupId: any; eventId: any; }) => ['group', params.groupId, 'calendarEvent', params.eventId],
        avatarGallery: (avatarId: any) => ['avatar', avatarId, 'gallery'],
        friends: (params: any) => ['friends', params],
        favoriteLimits: () => ['favorite', 'limits'],
        favorites: (params: any) => ['favorite', 'items', params],
        favoriteGroups: (params: any) => ['favorite', 'groups', params],
        favoriteWorlds: (params: any) => ['favorite', 'worlds', params],
        favoriteAvatars: (params: any) => ['favorite', 'avatars', params],
        galleryFiles: (params: any) => ['gallery', 'files', params],
        prints: (params: any) => ['gallery', 'prints', params],
        print: (printId: any) => ['gallery', 'print', printId],
        inventoryItem: (inventoryId: any) => ['inventory', 'item', inventoryId],
        userInventoryItem: (params: { userId: any; inventoryId: any; }) => ['inventory', 'item', params.userId, params.inventoryId],
        inventoryItems: (params: any) => ['inventory', 'items', params],
        inventoryTemplate: (inventoryTemplateId: any) => ['inventory', 'template', inventoryTemplateId],
        fileAnalysis: (params: { fileId: any; version: any; variant: any; }) => ['analysis', params.fileId, Number(params.version), String(params.variant || '')],
        worldPersistData: (worldId: any) => ['world', worldId, 'persistData'],
        mutualCounts: (userId: any) => ['user', userId, 'mutualCounts'],
        visits: () => ['visits'],
        file: (fileId: any) => ['file', fileId]
    }
}));

vi.mock('../user', () => ({
    default: {
        getUser: (params: { userId: string }) => mockGetUser(params),
        getMutualCounts: vi.fn()
    }
}));

vi.mock('../world', () => ({
    default: {
        getWorlds: (params: any, option?: string) => mockGetWorlds(params, option),
        getWorld: vi.fn()
    }
}));

vi.mock('../group', () => ({
    default: {
        getGroupCalendar: (groupId: string, query?: any) => mockGetGroupCalendar(groupId, query),
        getGroup: vi.fn(),
        getGroupPosts: vi.fn(),
        getGroupMember: vi.fn(),
        getGroupMembers: vi.fn(),
        getGroupGallery: vi.fn(),
        getGroupCalendarEvent: vi.fn(),
        getGroupCalendars: vi.fn(),
        getFollowingGroupCalendars: vi.fn(),
        getFeaturedGroupCalendars: vi.fn()
    }
}));

vi.mock('../avatar', () => ({
    default: {
        getAvatar: vi.fn(),
        getAvatarGallery: vi.fn(),
        getAvatars: vi.fn()
    }
}));
vi.mock('../friend', () => ({ default: { getFriends: vi.fn() } }));
vi.mock('../favorite', () => ({
    default: {
        getFavoriteLimits: vi.fn(),
        getFavorites: vi.fn(),
        getFavoriteGroups: vi.fn(),
        getFavoriteWorlds: vi.fn(),
        getFavoriteAvatars: vi.fn()
    }
}));
vi.mock('../vrcPlusIcon', () => ({ default: { getFileList: vi.fn() } }));
vi.mock('../vrcPlusImage', () => ({
    default: { getPrints: vi.fn(), getPrint: vi.fn() }
}));
vi.mock('../inventory', () => ({
    default: {
        getUserInventoryItem: vi.fn(),
        getInventoryItem: vi.fn(),
        getInventoryItems: vi.fn(),
        getInventoryTemplate: vi.fn()
    }
}));
vi.mock('../misc', () => ({
    default: {
        getFile: vi.fn(),
        getFileAnalysis: vi.fn(),
        getVisits: vi.fn(),
        hasWorldPersistData: vi.fn()
    }
}));

import queryRequest from '../queryRequest';

describe('queryRequest', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    test('routes user fetch through policy wrapper and returns cache marker', async () => {
        const data = { json: { id: 'usr_1' }, params: { userId: 'usr_1' } };
        mockGetUser.mockResolvedValue(data);
        mockFetchWithEntityPolicy.mockImplementation(async ({ queryFn }) => ({
            data: await queryFn(),
            cache: true
        }));

        const args = await queryRequest.fetch('user', { userId: 'usr_1' });

        expect(mockFetchWithEntityPolicy).toHaveBeenCalledWith(
            expect.objectContaining({
                queryKey: ['user', 'usr_1']
            })
        );
        expect(args.cache).toBe(true);
        expect((args as any).json.id).toBe('usr_1');
    });

    test('uses same queryKey for user and user.dialog callers', async () => {
        const data = { json: { id: 'usr_1' }, params: { userId: 'usr_1' } };
        mockGetUser.mockResolvedValue(data);
        mockFetchWithEntityPolicy.mockImplementation(async ({ queryFn }) => ({
            data: await queryFn(),
            cache: false
        }));

        await queryRequest.fetch('user', { userId: 'usr_1' });
        await queryRequest.fetch('user.dialog', { userId: 'usr_1' });

        const baseCall = mockFetchWithEntityPolicy.mock.calls[0][0];
        const dialogCall = mockFetchWithEntityPolicy.mock.calls[1][0];
        expect(baseCall.queryKey).toEqual(['user', 'usr_1']);
        expect(dialogCall.queryKey).toEqual(baseCall.queryKey);
    });

    test('applies staleTime zero for user.force', async () => {
        const data = { json: { id: 'usr_2' }, params: { userId: 'usr_2' } };
        mockGetUser.mockResolvedValue(data);
        mockFetchWithEntityPolicy.mockImplementation(async ({ queryFn }) => ({
            data: await queryFn(),
            cache: false
        }));

        await queryRequest.fetch('user.force', { userId: 'usr_2' });

        expect(mockFetchWithEntityPolicy).toHaveBeenCalledWith(
            expect.objectContaining({
                policy: expect.objectContaining({ staleTime: 0 }),
                label: 'user.force'
            })
        );
    });

    test('applies staleTime 60000 for user.dialog', async () => {
        const data = { json: { id: 'usr_3' }, params: { userId: 'usr_3' } };
        mockGetUser.mockResolvedValue(data);
        mockFetchWithEntityPolicy.mockImplementation(async ({ queryFn }) => ({
            data: await queryFn(),
            cache: false
        }));

        await queryRequest.fetch('user.dialog', { userId: 'usr_3' });

        expect(mockFetchWithEntityPolicy).toHaveBeenCalledWith(
            expect.objectContaining({
                policy: expect.objectContaining({ staleTime: 60_000 }),
                label: 'user.dialog'
            })
        );
    });

    test('supports worldsByUser option routing', async () => {
        const params = {
            userId: 'usr_me',
            n: 50,
            offset: 0,
            sort: 'updated',
            order: 'descending',
            user: 'me',
            releaseStatus: 'all',
            option: 'featured'
        };
        mockGetWorlds.mockResolvedValue({ json: [], params });
        mockFetchWithEntityPolicy.mockImplementation(async ({ queryFn }) => ({
            data: await queryFn(),
            cache: false
        }));

        await queryRequest.fetch('worldsByUser', params);

        expect(mockGetWorlds).toHaveBeenCalledWith(params, 'featured');
        expect(mockFetchWithEntityPolicy).toHaveBeenCalledWith(
            expect.objectContaining({
                queryKey: ['worlds', 'user', 'usr_me', params]
            })
        );
    });

    test('supports groupCalendar resource shape', async () => {
        mockGetGroupCalendar.mockResolvedValue({
            json: { results: [] },
            params: { groupId: 'grp_1' }
        });
        mockFetchWithEntityPolicy.mockImplementation(async ({ queryFn }) => ({
            data: await queryFn(),
            cache: false
        }));

        await queryRequest.fetch('groupCalendar', { groupId: 'grp_1' });

        expect(mockGetGroupCalendar).toHaveBeenCalledWith('grp_1');
        expect(mockFetchWithEntityPolicy).toHaveBeenCalledWith(
            expect.objectContaining({
                queryKey: ['group', 'grp_1', 'calendar']
            })
        );
    });

    test('throws on unknown resource', async () => {
        await expect(





            queryRequest.fetch('missing_resource' as any, {})
        ).rejects.toThrow('Unknown query resource');
    });

    test('throws on unknown caller variant', async () => {
        await expect(





            queryRequest.fetch('user.unknown' as any, { userId: 'usr_1' })
        ).rejects.toThrow('Unknown query resource: user.unknown');
    });
});
