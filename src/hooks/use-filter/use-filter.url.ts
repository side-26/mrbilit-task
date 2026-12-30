import type { WriteOptions } from './use-filter.types';
const changed = 'app:query-change';
export function subscribe(notify: () => void) {
  window.addEventListener('popstate', notify);
  window.addEventListener(changed, notify);
  return () => {
    window.removeEventListener('popstate', notify);
    window.removeEventListener(changed, notify);
  };
}
export const snapshot = () => window.location.search;
export const serverSnapshot = () => '';
export function commit(
  changes: Map<string, readonly string[]>,
  { history = 'push' }: WriteOptions = {},
) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  let dirty = false;
  for (const [key, values] of changes) {
    const current = url.searchParams.getAll(key);
    if (current.length === values.length && current.every((item, i) => item === values[i]))
      continue;
    url.searchParams.delete(key);
    for (const value of values) url.searchParams.append(key, value);
    dirty = true;
  }
  if (!dirty) return;
  if (history === 'replace') window.history.replaceState(window.history.state, '', url);
  else window.history.pushState(window.history.state, '', url);
  window.dispatchEvent(new Event(changed));
}
