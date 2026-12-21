import { describe, expect, it } from 'vitest';

import { createMutex } from './mutex';

describe('createMutex', () => {
  it('runs operations one at a time, in call order', async () => {
    const run = createMutex();
    const events: string[] = [];

    const first = run(async () => {
      events.push('first start');
      await new Promise(resolve => setTimeout(resolve, 10));
      events.push('first end');
      return 1;
    });
    const second = run(async () => {
      events.push('second start');
      return 2;
    });

    await expect(Promise.all([first, second])).resolves.toEqual([1, 2]);
    expect(events).toEqual(['first start', 'first end', 'second start']);
  });

  it.each([
    {
      kind: 'rejects',
      operation: () => Promise.reject(new Error('failed')),
    },
    {
      kind: 'throws synchronously',
      operation: (): Promise<never> => {
        throw new Error('failed');
      },
    },
  ])(
    'rejects and keeps running when an operation $kind',
    async ({ operation }) => {
      const run = createMutex();

      const failed = run(operation);
      const next = run(async () => 'next');

      await expect(failed).rejects.toThrow('failed');
      await expect(next).resolves.toBe('next');
    },
  );
});
