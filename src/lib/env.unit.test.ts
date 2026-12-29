import { vi, afterEach, it, expect } from 'vitest';
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});
it.each([
  '',
  'not a url',
  'https://a?',
  'https://a#',
  'https://a/?x=1',
  'https://user:password@host/api',
  'ftp://a',
  '/api',
])('rejects invalid API base %s', async (value) => {
  vi.stubEnv('VITE_API_BASE_URL', value);
  await expect(import('./env')).rejects.toThrow('VITE_API_BASE_URL');
});
it('strips trailing slashes only', async () => {
  vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:8080/api///');
  const { env } = await import('./env');
  expect(env.apiBaseUrl).toBe('http://localhost:8080/api');
});
