import {
  buildUrl,
  serializeBody,
  isRecord,
  normalizeSuccessResponse,
  failure,
  type CustomFetcherOptions,
  type CustomFetcherConfig,
  type RequestOptions,
  type FetcherResult,
} from './fetcher.shared';
export { InternalApiError } from './InternalFetchError';
import { HTTP_STATUS } from './http-status';
export type * from './fetcher.shared';
export function customFetcher<T = unknown, E = unknown, B = never>(
  options: CustomFetcherOptions<T, E, B>,
  config?: CustomFetcherConfig,
): Promise<FetcherResult<T, E>>;
export function customFetcher<T = unknown, E = unknown, B = never>(
  path: string,
  options?: RequestOptions<T, E, B>,
): Promise<FetcherResult<T, E>>;

export async function customFetcher<T, E, B>(
  input: string | CustomFetcherOptions<T, E, B>,
  second: RequestOptions<T, E, B> | CustomFetcherConfig = {},
): Promise<FetcherResult<T, E>> {
  const options = typeof input === 'string' ? (second as RequestOptions<T, E, B>) : input;
  const url = buildUrl(
    typeof input === 'string' ? input : input.url,
    options.query,
    options.apiVersion,
  );
  const headers = new Headers(options.headers);
  if (typeof input !== 'string' && 'customToken' in second && second.customToken)
    headers.set('Authorization', 'Bearer ' + second.customToken);
  const body = serializeBody(options.body, headers);
  const { signal, timeoutMs = 15000, method = 'GET' } = options;
  signal?.throwIfAborted();
  const controller = new AbortController();
  const timeout = new DOMException('Timeout', 'TimeoutError');
  const cancel = () => controller.abort(signal?.reason);
  signal?.addEventListener('abort', cancel, { once: true });
  const timer = setTimeout(() => controller.abort(timeout), timeoutMs);
  let status: number = HTTP_STATUS.BAD_GATEWAY;
  try {
    const response = await fetch(url, {
      headers,
      body,
      method,
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!response.ok) status = response.status;
    const text = await response.text();
    controller.signal.throwIfAborted();
    const value = !text && [201, 204].includes(response.status) ? undefined : JSON.parse(text);
    if (!response.ok || (isRecord(value) && value.isSuccess === false))
      return failure(status, value, options.parseErrorDetails);
    const result = normalizeSuccessResponse(value);
    return {
      ...result,
      data: options.parseSuccess ? options.parseSuccess(result.data) : (result.data as T),
    };
  } catch {
    if (controller.signal.aborted) {
      if (controller.signal.reason !== timeout) throw signal?.reason;
      return failure(HTTP_STATUS.GATEWAY_TIMEOUT);
    }
    return failure(status);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}
