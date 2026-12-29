import { env } from '../env';
export type QueryPrimitive = string | number | boolean;
export type QueryValue = QueryPrimitive | readonly QueryPrimitive[] | null | undefined;
export type QueryParams = Record<string, QueryValue>;
export type ResponseParser<T> = (value: unknown) => T;
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type FetchErrorMessageDTO = { value: string; label: string };
export type FetcherSuccess<T> = { isSuccess: true; message: string | null; data: T };
export type FetcherError<E = unknown> = {
  isSuccess: false;
  message: string | null;
  status?: number;
  data: {
    messages: FetchErrorMessageDTO[] | Record<string, never>;
    details: E | Record<string, never>;
  };
};
export type FetcherResult<T, E = unknown> = FetcherSuccess<T> | FetcherError<E>;
export type RequestOptions<T, E, B> = {
  query?: QueryParams;
  headers?: HeadersInit;
  timeoutMs?: number;
  signal?: AbortSignal;
  apiVersion?: number;
  cache?: 'no-store';
  parseSuccess?: ResponseParser<T>;
  parseErrorDetails?: ResponseParser<E>;
} & (
  | { method?: 'GET' | 'DELETE'; body?: never }
  | { method: 'POST' | 'PUT' | 'PATCH' | 'DELETE'; body: B }
);
export type CustomFetcherOptions<T, E = unknown, B = never> = RequestOptions<T, E, B> & {
  url: string;
};
export type CustomFetcherConfig = { customToken?: string };

function appendCanonicalQuery(url: URL, query?: QueryParams) {
  const entries = Object.entries(query ?? {})
    .filter((entry): entry is [string, Exclude<QueryValue, null | undefined>] => entry[1] != null)
    .sort(([left], [right]) => left.localeCompare(right));

  for (const [key, value] of entries) {
    for (const item of Array.isArray(value) ? value : [value]) {
      url.searchParams.append(key, String(item));
    }
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getNonEmptyMessage(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value : undefined;
}

function getResponseMessage(value: unknown): string | undefined {
  return isRecord(value) ? getNonEmptyMessage(value.message) : getNonEmptyMessage(value);
}

function hasMessage(
  value: Record<string, unknown>,
): value is Record<string, unknown> & { message: string | null } {
  return value.message === null || typeof value.message === 'string';
}

function isSuccessEnvelope(value: unknown): value is FetcherSuccess<unknown> {
  return (
    isRecord(value) && value.isSuccess === true && hasMessage(value) && Object.hasOwn(value, 'data')
  );
}

export function normalizeSuccessResponse(value: unknown): FetcherSuccess<unknown> {
  if (isSuccessEnvelope(value) && !Object.hasOwn(value, 'pagination')) return value;
  if (isRecord(value) && value.isSuccess === true) {
    const responseData = Object.hasOwn(value, 'data') ? value.data : undefined;
    const pagination = value.pagination;

    return {
      isSuccess: true,
      message: getResponseMessage(value) ?? null,
      data:
        Array.isArray(responseData) && isRecord(pagination)
          ? { result: responseData, pagination }
          : responseData,
    };
  }
  return { isSuccess: true, message: getResponseMessage(value) ?? null, data: value };
}

export const DEFAULT_API_VERSION = 2;
export function buildUrl(path: string, query?: QueryParams, version = DEFAULT_API_VERSION) {
  if (!Number.isSafeInteger(version) || version < 1) throw RangeError('Invalid version');
  const relative = path.replace(/^\//, '');
  if (
    path !== path.trim() ||
    [...relative].some((char) => char.charCodeAt(0) < 32) ||
    !relative ||
    relative.includes('//') ||
    /[\\?#:\s]/.test(relative)
  )
    throw TypeError('Invalid path');
  for (const part of relative.split('/')) {
    const decoded = decodeURIComponent(part);
    if (!decoded || /^(?:\.{1,2}|v\d+)$/i.test(decoded) || /[/\\%?#]/.test(decoded))
      throw TypeError('Invalid segment');
  }
  const url = new URL(env.apiBaseUrl + '/' + relative + '/v' + version);
  appendCanonicalQuery(url, query);
  return url.href;
}
export function serializeBody(body: unknown, headers: Headers) {
  if (body === undefined) return;
  if (body instanceof FormData) {
    headers.delete('Content-Type');
    return body;
  }
  headers.set('Content-Type', 'application/json');
  return JSON.stringify(body);
}
export function failure<E>(
  status: number,
  value?: unknown,
  parser?: ResponseParser<E>,
): FetcherError<E> {
  const envelope = isRecord(value) ? value : {};
  const data = isRecord(envelope.data) ? envelope.data : envelope;
  const messages = Array.isArray(data.messages)
    ? data.messages.filter(
        (entry): entry is FetchErrorMessageDTO =>
          isRecord(entry) && typeof entry.label === 'string' && typeof entry.value === 'string',
      )
    : {};
  let details: E | Record<string, never> = {};
  if (data.details !== undefined) {
    try {
      details = parser ? parser(data.details) : (data.details as E);
    } catch {
      /* Keep the HTTP status and messages on schema mismatch. */
    }
  }
  return {
    isSuccess: false,
    status,
    message: getResponseMessage(value) ?? null,
    data: { messages, details },
  };
}
