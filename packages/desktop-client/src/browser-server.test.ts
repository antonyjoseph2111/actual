import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('browser-server message origin', () => {
  const importScripts = vi.fn();
  const initApp = vi.fn(() => Promise.resolve());

  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal('importScripts', importScripts);
    vi.stubGlobal('backend', { initApp });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  async function sendInit(origin: string) {
    const addEventListener = vi
      .spyOn(self, 'addEventListener')
      .mockImplementation(() => undefined);
    // @ts-expect-error The worker script is untyped JavaScript
    await import('./browser-server.js');

    const onMessage = addEventListener.mock.calls[0][1] as unknown as (
      event: MessageEvent,
    ) => Promise<void>;
    await onMessage(
      new MessageEvent('message', { data: { type: 'init' }, origin }),
    );
  }

  it.each(['', self.location.origin])(
    'starts the backend for a message with origin "%s"',
    async origin => {
      await sendInit(origin);

      expect(importScripts).toHaveBeenCalledOnce();
      expect(initApp).toHaveBeenCalledOnce();
    },
  );

  it('ignores a message from another origin', async () => {
    await sendInit('https://evil.example');

    expect(importScripts).not.toHaveBeenCalled();
    expect(initApp).not.toHaveBeenCalled();
  });
});
