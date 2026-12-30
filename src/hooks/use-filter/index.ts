import { useMemo, useSyncExternalStore } from 'react';
import { subscribe, snapshot, serverSnapshot, commit } from './use-filter.url';
import type { FilterConfig, UseFilterResult } from './use-filter.types';
export type * from './use-filter.types';

function decode<T extends object>(config: FilterConfig<T>, search: string) {
  const params = new URLSearchParams(search);
  const filters: Partial<T> = {};
  const seen = new Set<string>();
  for (const key in config) {
    const codec = config[key];
    if (seen.has(codec.queryKey)) throw Error('Duplicate filter key: ' + codec.queryKey);
    seen.add(codec.queryKey);
    const values = params.getAll(codec.queryKey);
    try {
      filters[key] = values.length ? codec.decode(values) : codec.defaultValue;
    } catch {
      filters[key] = codec.defaultValue;
    }
  }
  // Every required config key was populated above.
  return filters as Readonly<T>;
}
export function useFilter<T extends object>(config: FilterConfig<T>): UseFilterResult<T> {
  const search = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const filters = useMemo(() => decode(config, search), [config, search]);
  const actions = useMemo<Omit<UseFilterResult<T>, 'filters'>>(() => {
    function encode<K extends keyof T>(key: K, value: T[K]) {
      const codec = config[key];
      return Object.is(value, codec.defaultValue) ? [] : codec.encode(value);
    }
    return {
      setFilter(key, value, options) {
        commit(new Map([[config[key].queryKey, encode(key, value)]]), options);
      },
      setFilters(patch, options) {
        const changes = new Map<string, readonly string[]>();
        for (const key in config) {
          const value = patch[key];
          if (Object.hasOwn(patch, key) && value !== undefined)
            changes.set(config[key].queryKey, encode(key, value));
        }
        commit(changes, options);
      },
      resetFilter(key, options) {
        commit(new Map([[config[key].queryKey, []]]), options);
      },
      resetFilters(options) {
        const changes = new Map<string, readonly string[]>();
        for (const key in config) changes.set(config[key].queryKey, []);
        commit(changes, options);
      },
    };
  }, [config]);
  return { filters, ...actions };
}
