import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { init } from '#platform/server/connection';
import type { Handlers } from '#types/handlers';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

test('only handles messages from its own page or origin', () => {
  const channel = { addEventListener: vi.fn(), postMessage: vi.fn() };
  init(channel as unknown as Window, {} as Handlers);
  const listener = channel.addEventListener.mock.calls[0][1];
  const receive = (origin: string) =>
    listener({
      origin,
      data: { id: origin, name: 'unknown-method', catchErrors: true },
    });

  receive('https://attacker.example');
  expect(channel.postMessage).not.toHaveBeenCalled();

  // Dedicated workers receive their page's messages with an empty origin
  receive('');
  receive(self.location.origin);
  expect(channel.postMessage.mock.calls.map(([msg]) => msg.id)).toEqual([
    '',
    self.location.origin,
  ]);
});
