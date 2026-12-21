import request from 'supertest';
import { fetch, Response } from 'undici';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { handlers as app, clearAllowlistCache } from './app-cors-proxy';

vi.mock('undici', async importOriginal => ({
  ...(await importOriginal()),
  fetch: vi.fn(),
}));

vi.mock('./load-config', () => ({
  config: { get: vi.fn(() => 'test-github-token') },
}));

vi.mock('./util/middlewares', () => ({
  requestLoggerMiddleware: (_req: unknown, _res: unknown, next: () => void) =>
    next(),
}));

vi.mock('./util/validate-user', () => ({
  validateSession: vi.fn(() => ({ userId: 'test-user' })),
}));

const repoUrl = 'https://github.com/user/repo';
const startUrl = `${repoUrl}/releases/download/v1/a.txt`;

function redirectTo(location: string, body: string | null = null) {
  return new Response(body, { status: 302, headers: { location } });
}

function isAllowlistRequest(input: unknown) {
  return typeof input === 'string' && input.endsWith('/plugins.json');
}

// Answers the allowlist request, then the proxied requests in order
function mockResponses(responses: Response[], allowlist = [repoUrl]) {
  vi.mocked(fetch).mockImplementation(async input =>
    isAllowlistRequest(input)
      ? new Response(JSON.stringify(allowlist.map(url => ({ url }))))
      : (responses.shift() ?? new Response('done')),
  );
}

function proxyCalls() {
  return vi
    .mocked(fetch)
    .mock.calls.filter(([url]) => !isAllowlistRequest(url));
}

describe('app-cors-proxy redirects', () => {
  beforeEach(() => {
    clearAllowlistCache();
    vi.mocked(fetch).mockReset();
    vi.spyOn(console, 'log').mockImplementation(vi.fn());
    vi.spyOn(console, 'warn').mockImplementation(vi.fn());
  });

  it('follows a redirect to another GitHub host without credentials', async () => {
    const assetUrl = 'https://release-assets.githubusercontent.com/a.txt';
    mockResponses([redirectTo(assetUrl, 'moved')]);

    const res = await request(app).get('/').query({ url: startUrl });

    expect(res.statusCode).toBe(200);
    expect(res.text).toBe('done');
    const [[, first], [secondUrl, second]] = proxyCalls();
    expect(first?.redirect).toBe('manual');
    expect(first?.headers).toHaveProperty('Authorization');
    expect(secondUrl).toBe(assetUrl);
    expect(second?.redirect).toBe('manual');
    expect(second?.headers).not.toHaveProperty('Authorization');
    expect(second?.headers).not.toHaveProperty('host');
  });

  it('keeps credentials on a same-origin redirect', async () => {
    mockResponses([redirectTo('/user/renamed/a.txt')]);

    const res = await request(app).get('/').query({ url: startUrl });

    expect(res.statusCode).toBe(200);
    const [, [secondUrl, second]] = proxyCalls();
    expect(secondUrl).toBe('https://github.com/user/renamed/a.txt');
    expect(second?.headers).toHaveProperty('Authorization');
  });

  it.each([
    'http://169.254.169.254/latest/meta-data',
    'https://github.com.example.com/a.txt',
    'ftp://github.com/a.txt',
  ])('does not follow a redirect to %s', async location => {
    mockResponses([redirectTo(location)]);

    const res = await request(app).get('/').query({ url: startUrl });

    expect(res.statusCode).toBe(500);
    expect(res.body.details).toContain('Blocked request to disallowed host');
    expect(proxyCalls()).toHaveLength(1);
  });

  it('does not request an allowlisted URL outside GitHub', async () => {
    const otherRepo = 'https://example.com/user/repo';
    mockResponses([], [otherRepo]);

    const res = await request(app).get('/').query({ url: otherRepo });

    expect(res.statusCode).toBe(500);
    expect(proxyCalls()).toHaveLength(0);
  });

  it('stops following a redirect loop', async () => {
    mockResponses(Array.from({ length: 21 }, () => redirectTo(startUrl)));

    const res = await request(app).get('/').query({ url: startUrl });

    expect(res.statusCode).toBe(500);
    expect(res.body.details).toBe('Too many redirects');
    expect(proxyCalls()).toHaveLength(21);
  });
});
