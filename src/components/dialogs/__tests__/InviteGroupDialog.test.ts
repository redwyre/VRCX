import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { ref } from 'vue';

const mocks = vi.hoisted(() => ({
    confirm: vi.fn(async () => ({ ok: true })),
    sendGroupInvite: vi.fn(async () => ({})),
    getGroup: vi.fn(async () => ({ json: { id: 'grp_1' } })),
    fetch: vi.fn(async () => ({ ref: { name: 'Group One' } })),
    setString: vi.fn(),
    getString: vi.fn(async () => ''),
    applyGroup: vi.fn((g) => g),
    inviteDialog: {
        __v_isRef: true,
        value: {
            visible: true,
            loading: false,
            groupId: 'grp_1',
            userId: '',
            userIds: ['usr_1'],
            groupName: '',
            userObject: null
        }
    }
}));

vi.mock('pinia', async (i) => ({ ...(await i()), storeToRefs: (s: any) => s }));
vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (k: any) => k }) }));
vi.mock('vue-sonner', () => ({ toast: { error: vi.fn() } }));
vi.mock('../../../shared/utils', () => ({ hasGroupPermission: () => true }));
vi.mock('../../../composables/useUserDisplay', () => ({
    useUserDisplay: () => ({ userImage: () => '', userStatusClass: () => '' })
}));
vi.mock('../../../stores', () => ({
    useFriendStore: () => ({
        vipFriends: ref([]),
        onlineFriends: ref([]),
        activeFriends: ref([]),
        offlineFriends: ref([])
    }),
    useGroupStore: () => ({
        currentUserGroups: ref(new Map()),
        inviteGroupDialog: mocks.inviteDialog,

        applyGroup: (g: any) => mocks.applyGroup(g)
    }),

    useModalStore: () => ({ confirm: (..._a: any[]) => mocks.confirm() })
}));
vi.mock('../../../api', () => ({
    groupRequest: {
        sendGroupInvite: (..._a: any[]) => mocks.sendGroupInvite(),

        getGroup: (..._a: any[]) => mocks.getGroup()
    },

    queryRequest: { fetch: (..._a: any[]) => mocks.fetch() }
}));
vi.mock('../../../services/config', () => ({
    default: {
        getString: (..._a: any[]) => mocks.getString(),
        setString: (...a: any[]) => mocks.setString(...a)
    }
}));
vi.mock('@/components/ui/dialog', () => ({
    Dialog: { template: '<div><slot /></div>' },
    DialogContent: { template: '<div><slot /></div>' },
    DialogHeader: { template: '<div><slot /></div>' },
    DialogTitle: { template: '<div><slot /></div>' },
    DialogFooter: { template: '<div><slot /></div>' }
}));
vi.mock('@/components/ui/button', () => ({
    Button: {
        emits: ['click'],
        template: '<button data-testid="btn" @click="$emit(\'click\')"><slot /></button>'
    }
}));
vi.mock('../../ui/virtual-combobox', () => ({
    VirtualCombobox: { template: '<div />' }
}));
vi.mock('lucide-vue-next', () => ({ Check: { template: '<i />' } }));

import InviteGroupDialog from '../InviteGroupDialog.vue';

describe('InviteGroupDialog.vue', () => {
    it('renders invite dialog', async () => {
        const wrapper = mount(InviteGroupDialog);
        expect(wrapper.text()).toContain('dialog.invite_to_group.header');
    });
});
