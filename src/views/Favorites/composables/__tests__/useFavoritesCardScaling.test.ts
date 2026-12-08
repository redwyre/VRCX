import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComputedRef, defineComponent, h, Ref, WritableComputedRef } from 'vue';
import { mount } from '@vue/test-utils';

const mocks = vi.hoisted(() => ({
    getString: vi.fn(async (_key, fallback) => fallback),
    setString: vi.fn()
}));

vi.mock('../../../../services/config.js', () => ({
    default: {
        getString: (key: string, defaultValue?: string) => mocks.getString(key, defaultValue),
        setString: (key: string, value: string) => mocks.setString(key, value)
    }
}));

import { useFavoritesCardScaling } from '../useFavoritesCardScaling';

function mountComposable() {
    let api: {
        cardScale: WritableComputedRef<number, number>;
        cardSpacing: WritableComputedRef<any, any>;
        slider: { min: any; max: any; step: any };
        spacingSlider: { min: any; max: any; step: any };
        containerRef: Ref<any, any>;
        gridStyle: ComputedRef<
            (
                count?: number,
                options?: any
            ) => {
                '--favorites-card-min-width': string;
                '--favorites-card-gap': string;
                '--favorites-card-target-width': string;
                '--favorites-grid-columns': string;
                '--favorites-card-scale': string;
                '--favorites-card-padding-y': string;
                '--favorites-card-padding-x': string;
                '--favorites-card-content-gap': string;
                '--favorites-card-action-gap': string;
                '--favorites-card-action-group-gap': string;
                '--favorites-card-action-margin': string;
                '--favorites-card-checkbox-margin': string;
                '--favorites-card-spacing-scale': string;
            }
        >;
    };
    const Comp = defineComponent({
        setup() {
            api = useFavoritesCardScaling({
                configKey: 'scale-key',
                spacingConfigKey: 'spacing-key'
            });
            return () => h('div');
        }
    });
    mount(Comp);
    return api;
}

describe('useFavoritesCardScaling', () => {
    beforeEach(() => {
        mocks.getString.mockClear();
        mocks.setString.mockClear();
    });

    it('builds grid style css vars from scale/spacing', async () => {
        const api = mountComposable();

        api.cardScale.value = 0.8;

        api.cardSpacing.value = 1.2;

        const style = api.gridStyle.value(3, { preferredColumns: 2 });

        expect(style['--favorites-card-scale']).toBe('0.80');
        expect(style['--favorites-card-spacing-scale']).toBe('1.20');
        expect(Number(style['--favorites-grid-columns'])).toBeGreaterThanOrEqual(1);
        expect(mocks.setString).toHaveBeenCalledWith('scale-key', '0.8');
        expect(mocks.setString).toHaveBeenCalledWith('spacing-key', '1.2');
    });
});
