import { afterEach, it, expect, vi } from 'vitest';
vi.stubEnv('VITE_API_BASE_URL', 'https://train.staging.mrbilit.com/api/');
const { customFetcher } = await import('./customFetcher');
const request = vi.fn<typeof fetch>();
function respond(data: unknown, status = 200) {
  request.mockResolvedValueOnce(
    new Response(typeof data === 'string' ? data : JSON.stringify(data), { status }),
  );
}
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  request.mockReset();
});
import { beforeEach } from 'vitest';
beforeEach(() => {
  vi.stubGlobal('fetch', request);
});
it('uses the same canonical URL with either signature', async () => {
  respond({ trains: [] });
  respond({ isSuccess: true, message: null, data: [] });
  respond({ isSuccess: true, data: [1], pagination: { size: 1 } });
  expect(
    await customFetcher({
      url: '/GetAvailable',
      query: { from: 1, to: 191, date: '2026-11-19', disableCache: true },
    }),
  ).toMatchObject({ data: { trains: [] } });
  expect(
    await customFetcher('GetAvailable', {
      query: { to: 191, disableCache: true, date: '2026-11-19', from: 1 },
    }),
  ).toEqual({ isSuccess: true, message: null, data: [] });
  const url =
    'https://train.staging.mrbilit.com/api/GetAvailable/v2?date=2026-11-19&disableCache=true&from=1&to=191';
  expect(request.mock.calls.map((c) => c[0])).toEqual([url, url]);
  expect(request.mock.calls[0][1]).toMatchObject({ method: 'GET', cache: 'no-store' });
  expect([...new Headers(request.mock.calls[0][1]?.headers)]).toEqual([]);
  expect(
    await customFetcher('x', {
      apiVersion: 3,
      query: { a: ['تهران +', 0, false, ''], b: null, c: undefined },
    }),
  ).toMatchObject({ data: { result: [1], pagination: { size: 1 } } });
  expect(request.mock.calls[2][0]).toBe(
    'https://train.staging.mrbilit.com/api/x/v3?a=%D8%AA%D9%87%D8%B1%D8%A7%D9%86+%2B&a=0&a=false&a=',
  );
});
it.each(['//x', '../a', '/%2e%2e', 'https://x', 'x?y', 'x#y', 'x/v2', 'x\\y', ''])(
  'rejects %s',
  async (path) => {
    await expect(customFetcher(path)).rejects.toThrow();
    expect(request).not.toHaveBeenCalled();
  },
);
it('rejects invalid versions', async () => {
  for (const apiVersion of [0, -1, 2.2])
    await expect(customFetcher('x', { apiVersion })).rejects.toThrow();
  expect(request).not.toHaveBeenCalled();
});
it('serializes JSON and leaves form boundaries to the browser', async () => {
  respond(undefined, 201);
  respond(undefined, 204);
  expect(await customFetcher('x', { method: 'POST', body: { a: 2 } })).toMatchObject({
    isSuccess: true,
    data: undefined,
  });
  expect(request.mock.calls[0][1]?.body).toBe('{"a":2}');
  expect(new Headers(request.mock.calls[0][1]?.headers).get('content-type')).toBe(
    'application/json',
  );
  const body = new FormData();
  expect(
    await customFetcher('x', { method: 'POST', body, headers: { 'Content-Type': 'text/plain' } }),
  ).toMatchObject({ isSuccess: true });
  expect(request.mock.calls[1][1]?.body).toBe(body);
  expect(new Headers(request.mock.calls[1][1]?.headers).has('content-type')).toBe(false);
});
it('handles HTTP and protocol failures', async () => {
  const fail = () => {
    throw Error();
  };
  const data = { messages: [{ label: 'الف', value: 'ب' }], details: { id: 1 } };
  for (const status of [200, 422]) respond({ isSuccess: false, message: 'خطا', data }, status);
  respond('<html>', 500);
  respond('oops');
  respond({});
  respond({ data }, 422);
  request.mockRejectedValueOnce(Error());
  for (const status of [502, 422])
    expect(await customFetcher('x')).toEqual({ isSuccess: false, message: 'خطا', status, data });
  for (const status of [500, 502])
    expect(await customFetcher('x')).toMatchObject({ status, data: { messages: {}, details: {} } });
  expect(await customFetcher('x', { parseSuccess: fail })).toMatchObject({ status: 502 });
  expect(await customFetcher('x', { parseErrorDetails: fail })).toMatchObject({
    status: 422,
    data: { details: {} },
  });
  expect(await customFetcher('x')).toMatchObject({ status: 502 });
});
it('distinguishes cancellation and timeout and removes listeners', async () => {
  vi.useFakeTimers();
  request.mockImplementation(
    (_url, init) =>
      new Promise((_resolve, reject) =>
        init?.signal?.addEventListener('abort', () => reject(init.signal?.reason)),
      ),
  );
  const controller = new AbortController();
  const signal = controller.signal;
  const remove = vi.spyOn(signal, 'removeEventListener');
  const timed = customFetcher('x', { signal });
  await vi.advanceTimersByTimeAsync(15000);
  expect(await timed).toMatchObject({ status: 504 });
  respond({});
  await customFetcher('x', { signal });
  expect(remove).toHaveBeenCalledTimes(2);
  const pending = customFetcher('x', { signal });
  controller.abort('cancel');
  await expect(pending).rejects.toBe('cancel');
  await expect(customFetcher('x', { signal })).rejects.toBe('cancel');
  expect(request).toHaveBeenCalledTimes(3);
  expect(vi.getTimerCount()).toBe(0);
});
function typeChecks() {
  // @ts-expect-error GET cannot carry a body
  customFetcher('x', { method: 'GET', body: 1 });
  // @ts-expect-error versions are numeric
  customFetcher('x', { apiVersion: '3' });
}
void typeChecks;
it('parses success and failure details once and respects custom headers', async () => {
  const parseSuccess = vi.fn((value: unknown) => Number(value));
  respond({ isSuccess: true, message: 'ok', data: '12' });
  expect(
    await customFetcher(
      { url: 'count', parseSuccess, headers: { accept: 'application/json' } },
      { customToken: 'example' },
    ),
  ).toEqual({ isSuccess: true, data: 12, message: 'ok' });
  const headers = new Headers(request.mock.calls[0][1]?.headers);
  expect(headers.get('accept')).toBe('application/json');
  expect(headers.get('authorization')).toBe('Bearer example');
  expect(parseSuccess).toHaveBeenCalledOnce();
  respond({ data: { details: '12' } }, 422);
  expect(await customFetcher('count', { parseErrorDetails: Number })).toMatchObject({
    status: 422,
    data: { details: 12 },
  });
});
it('cleans up while reading the body or throwing in a parser', async () => {
  vi.useFakeTimers();
  const signal = new AbortController().signal;
  const remove = vi.spyOn(signal, 'removeEventListener');
  const broken = new Response();
  vi.spyOn(broken, 'text').mockRejectedValueOnce(Error('interrupted'));
  request.mockResolvedValueOnce(broken);
  respond({});
  await customFetcher('x', { signal });
  await customFetcher('x', {
    signal,
    parseSuccess() {
      throw Error();
    },
  });
  expect(vi.getTimerCount()).toBe(0);
  expect(remove).toHaveBeenCalledTimes(2);
});
