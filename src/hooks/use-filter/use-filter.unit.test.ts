// @vitest-environment jsdom
import { it, expect, vi, afterEach } from 'vitest';
import { renderHook, act, cleanup } from '@testing-library/react';
import { useFilter, type FilterConfig } from './index';
const config = {
  page: {
    queryKey: 'page',
    defaultValue: 1,
    decode: (values) => {
      if (values.length !== 1 || !/^\d+$/.test(values[0])) throw Error();
      return Number(values[0]);
    },
    encode: (n) => [String(n)],
  },
  tags: {
    queryKey: 'tag',
    defaultValue: [],
    decode: (values) => values,
    encode: (values) => values,
  },
} satisfies FilterConfig<{ page: number; tags: readonly string[] }>;
const mount = () => renderHook(() => useFilter<{ page: number; tags: readonly string[] }>(config));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  history.replaceState(null, '', '/');
});
it('reads defaults without writing, tolerates invalid values and restores on remount', () => {
  const push = vi.spyOn(history, 'pushState');
  const replace = vi.spyOn(history, 'replaceState');
  const first = mount();
  expect(first.result.current.filters).toEqual({ page: 1, tags: [] });
  expect(push).not.toHaveBeenCalled();
  expect(replace).not.toHaveBeenCalled();
  first.unmount();
  for (const search of ['?page=x', '?page=2&page=2']) {
    history.replaceState(null, '', search);
    const view = mount();
    expect(view.result.current.filters.page).toBe(1);
    view.unmount();
  }
  expect(replace).toHaveBeenCalledTimes(2);
  history.replaceState(null, '', '?page=5');
  expect(mount().result.current.filters.page).toBe(5);
});
it('writes an atomic patch, preserves history state, unrelated keys, repeated fields and hash', () => {
  history.replaceState({ id: 9 }, '', '/trains?a=x&a=y#list');
  const push = vi.spyOn(history, 'pushState');
  const replace = vi.spyOn(history, 'replaceState');
  const first = mount().result;
  const second = mount().result;
  act(() => first.current.setFilters({ page: 3, tags: ['تهران', 'a+b'] }));
  expect(push).toHaveBeenCalledOnce();
  expect(second.current.filters).toEqual({ page: 3, tags: ['تهران', 'a+b'] });
  expect(first.current.filters).toEqual(second.current.filters);
  expect(history.state).toEqual({ id: 9 });
  act(() => first.current.resetFilter('page', { history: 'replace' }));
  expect(replace).toHaveBeenCalledOnce();
  expect(second.current.filters.tags).toHaveLength(2);
  act(() => second.current.resetFilters());
  expect(location.pathname + location.search + location.hash).toBe('/trains?a=x&a=y#list');
});
it('merges same-tick updates including independent groups, with no redundant events', () => {
  const one = mount().result;
  const two = renderHook(() => useFilter({ other: { ...config.page, queryKey: 'other' } })).result;
  const push = vi.spyOn(history, 'pushState');
  const event = vi.spyOn(window, 'dispatchEvent');
  act(() => {
    one.current.setFilter('page', 2);
    one.current.setFilter('tags', ['a']);
    two.current.setFilter('other', 4);
    one.current.setFilter('page', 2);
  });
  expect(location.search).toBe('?page=2&tag=a&other=4');
  expect(push).toHaveBeenCalledTimes(3);
  expect(event).toHaveBeenCalledTimes(3);
  act(() => one.current.resetFilters());
  expect(location.search).toBe('?other=4');
});
it('unsubscribes both listeners', () => {
  const add = vi.spyOn(window, 'addEventListener');
  const remove = vi.spyOn(window, 'removeEventListener');
  mount().unmount();
  for (const type of ['popstate', 'app:query-change']) {
    const listener = add.mock.calls.find(([key]) => key === type)?.[1];
    expect(listener).toBeDefined();
    expect(remove).toHaveBeenCalledWith(type, listener);
  }
});
