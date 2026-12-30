export type FilterCodec<T> = Readonly<{
  queryKey: string;
  defaultValue: T;
  decode: (values: readonly string[]) => T;
  encode: (value: T) => readonly string[];
}>;
export type FilterConfig<T extends object> = { readonly [K in keyof T]-?: FilterCodec<T[K]> };
export type FilterHistoryMode = 'push' | 'replace';
export type WriteOptions = { history?: FilterHistoryMode };
export type UseFilterResult<T extends object> = {
  readonly filters: Readonly<T>;
  setFilter<K extends keyof T>(key: K, value: T[K], options?: WriteOptions): void;
  setFilters(patch: Partial<T>, options?: WriteOptions): void;
  resetFilter(key: keyof T, options?: WriteOptions): void;
  resetFilters(options?: WriteOptions): void;
};
