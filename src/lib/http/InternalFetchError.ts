import type { FetcherError } from './fetcher.shared';
export class InternalApiError<E = unknown> extends Error {
  readonly data: FetcherError<E>['data'];
  readonly status?: number;
  constructor(message: string, data: FetcherError<E>['data'], status?: number) {
    super(message);
    this.name = 'InternalApiError';
    this.data = data;
    this.status = status;
  }
}
