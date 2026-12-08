// TODO(ts-migrate): Check that this import is the one meant; TypeScript offered the name from
// several modules.
// describe was taken from vitest, over node:test. test was taken from vitest, over node:test
// and node:test.
import { describe, test, expect } from 'vitest';
import { createRateLimiter } from '../throttle';

describe('createRateLimiter', () => {
    test('schedule executes function and returns result', async () => {
        const limiter = createRateLimiter({
            limitPerInterval: 10,
            intervalMs: 1000
        });

        const result = await limiter.schedule<number>(async () => 42);
        expect(result).toBe(42);
    });

    test('schedule executes async functions', async () => {
        const limiter = createRateLimiter({
            limitPerInterval: 10,
            intervalMs: 1000
        });

        const result = await limiter.schedule<string>(async () => new Promise((r) => setTimeout(() => r('async'), 10)));
        expect(result).toBe('async');
    });

    test('allows bursts up to limit', async () => {
        const limiter = createRateLimiter({
            limitPerInterval: 3,
            intervalMs: 1000
        });
        const results = [];
        for (let i = 0; i < 3; i++) {
            results.push(await limiter.schedule(async () => i));
        }
        expect(results).toEqual([0, 1, 2]);
    });

    test('clear resets the rate limiter', async () => {
        const limiter = createRateLimiter({
            limitPerInterval: 1,
            intervalMs: 50
        });

        await limiter.schedule(async () => 'first');
        limiter.clear();
        // After clear, should be able to schedule immediately

        const result = await limiter.schedule(async () => 'second');
        expect(result).toBe('second');
    });

    test('wait resolves without executing a function', async () => {
        const limiter = createRateLimiter({
            limitPerInterval: 10,
            intervalMs: 1000
        });
        await expect(limiter.wait()).resolves.toBeUndefined();
    });
});
