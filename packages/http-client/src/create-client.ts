import { HttpError } from './http-error.js';
import { generateTraceId, TRACE_ID_HEADER } from './trace-id.js';

const BACKOFF_BASE_MS = 100;

export interface ClientOptions {
  baseUrl: string;
  timeoutMs?: number;
  retry?: number;
}

export interface RequestOptions {
  headers?: Record<string, string>;
}

export interface Client {
  get<TResponse>(path: string, options?: RequestOptions): Promise<TResponse>;
  post<TResponse>(path: string, body: unknown, options?: RequestOptions): Promise<TResponse>;
}

interface RawResponse {
  ok: boolean;
  status: number;
  text: string;
}

export function createClient({ baseUrl, timeoutMs = 5000, retry = 2 }: ClientOptions): Client {
  const root = baseUrl.replace(/\/+$/, '');

  async function send(url: string, init: RequestInit): Promise<RawResponse> {
    const response = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
    return { ok: response.ok, status: response.status, text: await response.text() };
  }

  async function sendWithRetry(url: string, init: RequestInit): Promise<RawResponse> {
    for (let attempt = 0; ; attempt += 1) {
      const isLastAttempt = attempt >= retry;

      try {
        const response = await send(url, init);
        if (response.status < 500 || isLastAttempt) {
          return response;
        }
      } catch (error) {
        if (isLastAttempt) {
          throw error;
        }
      }

      await sleep(BACKOFF_BASE_MS * 2 ** attempt);
    }
  }

  async function request<TResponse>(
    method: 'GET' | 'POST',
    path: string,
    options: RequestOptions = {},
    body?: unknown,
  ): Promise<TResponse> {
    const headers = new Headers(options.headers);
    const traceId = headers.get(TRACE_ID_HEADER) ?? generateTraceId();
    headers.set(TRACE_ID_HEADER, traceId);

    const init: RequestInit = { method, headers };
    if (body !== undefined) {
      headers.set('content-type', 'application/json');
      init.body = JSON.stringify(body);
    }

    const response = await sendWithRetry(`${root}/${path.replace(/^\/+/, '')}`, init);
    if (!response.ok) {
      throw toHttpError(response, traceId);
    }

    return (response.text ? JSON.parse(response.text) : undefined) as TResponse;
  }

  return {
    get: (path, options) => request('GET', path, options),
    post: (path, body, options) => request('POST', path, options, body),
  };
}

function toHttpError({ status, text }: RawResponse, traceId: string): HttpError {
  const error = parseErrorBody(text);
  return new HttpError(
    status,
    error?.code ?? 'HTTP_ERROR',
    error?.message ?? `Request failed with status ${status}`,
    traceId,
  );
}

function parseErrorBody(text: string): { code?: string; message?: string } | undefined {
  try {
    return (JSON.parse(text) as { error?: { code?: string; message?: string } } | null)?.error;
  } catch {
    return undefined;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
