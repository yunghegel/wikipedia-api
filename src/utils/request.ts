/**
 * HTTP request utilities for Wikipedia API
 */

import type { ApiResponse, ApiErrorResponse, ContinueToken } from '../types';

/** Wikipedia API error */
export class WikipediaApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public docref?: string,
  ) {
    super(message);
    this.name = 'WikipediaApiError';
  }
}

/** Network or fetch error */
export class WikipediaNetworkError extends Error {
  constructor(
    message: string,
    public cause?: Error,
  ) {
    super(message);
    this.name = 'WikipediaNetworkError';
  }
}

/** Configuration for the Wikipedia client */
export interface WikipediaClientConfig {
  /** Base API URL (default: https://en.wikipedia.org/w/api.php) */
  apiUrl?: string;
  /** Wikipedia language code (default: en) */
  language?: string;
  /** User-Agent header (required by Wikipedia API policy) */
  userAgent: string;
  /** Request timeout in milliseconds (default: 30000) */
  timeout?: number;
  /** Maximum retries on failure (default: 3) */
  maxRetries?: number;
  /** Custom fetch implementation */
  fetch?: typeof fetch;
}

/** Default configuration values */
export const DEFAULT_CONFIG: Required<Omit<WikipediaClientConfig, 'userAgent' | 'fetch'>> = {
  apiUrl: 'https://en.wikipedia.org/w/api.php',
  language: 'en',
  timeout: 30000,
  maxRetries: 3,
};

/** Build the API URL for a given language */
export function buildApiUrl(language: string): string {
  return `https://${language}.wikipedia.org/w/api.php`;
}

/** Serialize parameters for URL query string */
export function serializeParams(params: Record<string, unknown>): URLSearchParams {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) {
      continue;
    }

    if (Array.isArray(value)) {
      searchParams.set(key, value.join('|'));
    } else if (typeof value === 'boolean') {
      if (value) {
        searchParams.set(key, '1');
      }
    } else {
      searchParams.set(key, String(value));
    }
  }

  return searchParams;
}

/** Make an API request */
export async function makeRequest<T>(
  config: WikipediaClientConfig,
  params: Record<string, unknown>,
): Promise<T> {
  const {
    apiUrl = buildApiUrl(config.language || DEFAULT_CONFIG.language),
    userAgent,
    timeout = DEFAULT_CONFIG.timeout,
    maxRetries = DEFAULT_CONFIG.maxRetries,
  } = config;

  const fetchFn = config.fetch || globalThis.fetch;

  const fullParams = {
    ...params,
    format: 'json',
    formatversion: 2,
    origin: '*',
  };

  const url = `${apiUrl}?${serializeParams(fullParams)}`;

  let lastError: Error | undefined;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const response = await fetchFn(url, {
        method: 'GET',
        headers: {
          'User-Agent': userAgent,
          Accept: 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new WikipediaNetworkError(
          `HTTP ${response.status}: ${response.statusText}`,
        );
      }

      const data = await response.json();

      // Check for API errors
      if ('error' in data) {
        const errorResponse = data as ApiErrorResponse;
        throw new WikipediaApiError(
          errorResponse.error.code,
          errorResponse.error.info,
          errorResponse.error.docref,
        );
      }

      return data as T;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // Don't retry on API errors (they won't change)
      if (error instanceof WikipediaApiError) {
        throw error;
      }

      // Wait before retry with exponential backoff
      if (attempt < maxRetries) {
        await new Promise((resolve) =>
          setTimeout(resolve, Math.pow(2, attempt) * 1000),
        );
      }
    }
  }

  throw new WikipediaNetworkError(
    `Request failed after ${maxRetries + 1} attempts`,
    lastError,
  );
}

/** Result with pagination info */
export interface PaginatedResult<T> {
  data: T;
  continue?: ContinueToken;
  hasMore: boolean;
}

/** Async iterator for paginated results */
export async function* paginatedRequest<TResponse, TItem>(
  config: WikipediaClientConfig,
  baseParams: Record<string, unknown>,
  extractItems: (response: TResponse) => TItem[],
  maxItems?: number,
): AsyncGenerator<TItem, void, unknown> {
  let continueToken: ContinueToken | undefined;
  let itemCount = 0;

  do {
    const params = {
      ...baseParams,
      ...(continueToken || {}),
    };

    const response = await makeRequest<ApiResponse<TResponse>>(config, params);

    if (response.query) {
      const items = extractItems(response.query as TResponse);

      for (const item of items) {
        yield item;
        itemCount++;

        if (maxItems && itemCount >= maxItems) {
          return;
        }
      }
    }

    continueToken = response.continue;
  } while (continueToken);
}

/** Collect all items from a paginated request */
export async function collectPaginated<TResponse, TItem>(
  config: WikipediaClientConfig,
  baseParams: Record<string, unknown>,
  extractItems: (response: TResponse) => TItem[],
  maxItems?: number,
): Promise<TItem[]> {
  const items: TItem[] = [];

  for await (const item of paginatedRequest(
    config,
    baseParams,
    extractItems,
    maxItems,
  )) {
    items.push(item);
  }

  return items;
}
