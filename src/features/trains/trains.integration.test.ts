// @vitest-environment jsdom
import { it, expect, vi, afterEach } from 'vitest';
import { renderHook, act, waitFor, cleanup } from '@testing-library/react';
import { createElement, type PropsWithChildren } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTrainSearch } from './trains.hooks';
import { defaultRoute } from './trains.constants';
import { getAvailableTrains } from './trains.apis';
import type { TrainSearchParams } from './trains.types';
import { env } from '@/lib/env';
import { InternalApiError } from '@/lib/http/customFetcher';
const price = {
  id: 7,
  wagonName: 'کوپه',
  price: 100,
  capacity: 2,
  isAvailable: false,
  reservationAvailable: false,
};
function train(time: string, classes = [price]) {
  return {
    id: 21,
    providerName: 'قطار سریع',
    departureTime: '2026-11-19T' + time,
    prices: [{ sellType: 1, classes }],
  };
}

afterEach(() => {
  cleanup();
  history.replaceState(null, '', '/');
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { resolve, reject, promise };
}
function useObservedSearch() {
  const state = useTrainSearch();
  return {
    submit: state.submit,
    setFilters: state.setFilters,
    phase: state.phase,
    submitted: 'submitted' in state ? state.submitted : undefined,
    options: state.phase === 'success' ? state.options : undefined,
    prepared: state.phase === 'success' ? state.prepared : undefined,
    error: state.phase === 'error' ? state.error : undefined,
    retry: state.phase === 'error' ? state.retry : undefined,
  };
}
function setup() {
  const requests: Array<{
    url: URL;
    signal: AbortSignal;
    response: ReturnType<typeof deferred<Response>>;
  }> = [];
  vi.stubGlobal('fetch', (url: string, options: RequestInit) => {
    const response = deferred<Response>();
    requests.push({ url: new URL(url), signal: options.signal!, response });
    // Deliberately ignore abort so individual tests can resolve requests out of order.
    return response.promise;
  });
  const client = new QueryClient();
  const { result, unmount } = renderHook(useObservedSearch, {
    wrapper: ({ children }: PropsWithChildren) =>
      createElement(QueryClientProvider, { client }, children),
  });
  function submit(route: TrainSearchParams = defaultRoute) {
    act(() => result.current.submit(route));
  }
  return { requests, result, submit, unmount };
}
it('starts only on submit and toggles locally without requests', async () => {
  const { requests, result, submit } = setup();
  expect(result.current.phase).toBe('idle');
  expect(requests).toHaveLength(0);
  submit();
  expect(result.current.phase).toBe('loading');
  expect(requests[0].url.href).toBe(
    env.apiBaseUrl + `/GetAvailable/v2?date=${defaultRoute.date}&disableCache=true&from=1&to=191`,
  );
  requests[0].response.resolve(
    Response.json({ trains: [train('10:00:00'), train('12:00:00', [{ ...price, price: 1 }])] }),
  );
  await waitFor(() => expect(result.current.phase).toBe('success'));
  const prepared = result.current.prepared;
  for (const sortByPrice of [true, false])
    for (const afterNoonOnly of [true, false]) {
      act(() => result.current.setFilters({ sortByPrice, afterNoonOnly }));
      expect(result.current.prepared).toBe(prepared);
      expect(result.current.options).toHaveLength(afterNoonOnly ? 1 : 2);
    }
  expect(requests).toHaveLength(1);
});
it.each([191, 21])(
  'cancels the previous request even for a repeat; late outcome cannot replace %i',
  async (to) => {
    const { requests, result, submit, unmount } = setup();
    submit();
    submit({ ...defaultRoute, to });
    expect(requests).toHaveLength(2);
    expect(requests[0].signal.aborted).toBe(true);
    expect(requests[1].signal.aborted).toBe(false);
    requests[1].response.resolve(Response.json({ trains: [train('14:00:00')] }));
    await waitFor(() => expect(result.current.options?.[0].departureTime).toBe('14:00'));
    await act(async () => {
      if (to === 191) requests[0].response.reject(Error('old'));
      else requests[0].response.resolve(Response.json({ trains: [] }));
      await requests[0].response.promise.catch(() => undefined);
    });
    expect(result.current.phase).toBe('success');
    expect(result.current.submitted?.to).toBe(to);
    expect(result.current.options).toHaveLength(1);
    submit();
    expect(result.current.options).toBeUndefined();
    unmount();
    expect(requests[2].signal.aborted).toBe(true);
  },
);
it('isolates late data even when the API ignores cancellation', async () => {
  const api = await import('./trains.apis');
  const old = deferred<Awaited<ReturnType<typeof getAvailableTrains>>>();
  vi.spyOn(api, 'getAvailableTrains')
    .mockReturnValueOnce(old.promise)
    .mockResolvedValueOnce({ trains: [] });
  const { result, submit } = setup();
  submit();
  submit();
  await waitFor(() => expect(result.current.phase).toBe('success'));
  await act(async () => {
    old.resolve({ trains: [train('13:00:00')] });
    await old.promise;
  });
  expect(result.current.options).toEqual([]);
});
it.each([
  new Response('bad', { status: 500 }),
  Response.json({}),
  Response.json({ isSuccess: false }),
  Response.json({ trains: [train('25:00:00')] }),
])('handles failure %# and retries with the same snapshot', async (failure) => {
  const { requests, result, submit } = setup();
  submit();
  requests[0].response.resolve(failure);
  await waitFor(() => expect(result.current.phase).toBe('error'));
  expect(result.current.error).toBeInstanceOf(InternalApiError);
  expect(requests).toHaveLength(1);
  act(() => result.current.retry?.());
  expect(requests[1].url.href).toBe(requests[0].url.href);
  requests[1].response.resolve(
    Response.json({ trains: [train('00:00:00', [{ ...price, capacity: 0 }])] }),
  );
  await waitFor(() => expect(result.current.options).toEqual([]));
});
it('surfaces network and timeout failures', async () => {
  vi.useFakeTimers();
  try {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockRejectedValueOnce(Error('offline'))
        .mockImplementationOnce(
          (_url, { signal }) =>
            new Promise((_resolve, reject) =>
              signal.addEventListener('abort', () => reject(signal.reason)),
            ),
        ),
    );
    await expect(getAvailableTrains(defaultRoute)).rejects.toMatchObject({ status: 502 });
    const timed = expect(getAvailableTrains(defaultRoute)).rejects.toMatchObject({ status: 504 });
    await vi.advanceTimersByTimeAsync(15000);
    await timed;
  } finally {
    vi.useRealTimers();
  }
});

it('uses navigation during loading without replacing the active query', async () => {
  history.replaceState(null, '', '/?afterNoon=1&afterNoon=1&sort=unsupported');
  const { result, requests, submit } = setup();
  submit();
  act(() => {
    history.replaceState(null, '', '/?afterNoon=1&sort=price-asc');
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  expect(requests[0].signal.aborted).toBe(false);
  requests[0].response.resolve(Response.json({ trains: [train('10:00:00'), train('12:00:00')] }));
  await waitFor(() => expect(result.current.options).toHaveLength(1));
  act(() => {
    history.replaceState(null, '', '/?afterNoon=1&afterNoon=1&sort=unsupported');
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  expect(result.current.options).toBe(result.current.prepared?.all);
  expect(requests).toHaveLength(1);
});
