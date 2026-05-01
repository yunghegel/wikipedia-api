/**
 * Search-related API functions
 */

import type { WikipediaClientConfig } from '../utils/request';
import { makeRequest, paginatedRequest, collectPaginated } from '../utils/request';
import { Namespace } from '../types';
import type {
  ApiResponse,
  SearchResult,
  SearchResponse,
  SearchParams,
  SearchInfo,
  OpenSearchSuggestion,
  OpenSearchParams,
  PrefixSearchResult,
  PrefixSearchParams,
  GeoSearchResult,
  GeoSearchParams,
} from '../types';

/** Search query response */
interface SearchQueryResponse {
  searchinfo?: SearchInfo;
  search?: SearchResult[];
}

/** Search for pages */
export async function search(
  config: WikipediaClientConfig,
  query: string,
  params: Omit<SearchParams, 'search'> = {},
): Promise<SearchResponse> {
  const response = await makeRequest<ApiResponse<SearchQueryResponse>>(config, {
    action: 'query',
    list: 'search',
    srsearch: query,
    srnamespace: Array.isArray(params.namespace)
      ? params.namespace.join('|')
      : params.namespace,
    srlimit: params.limit || 20,
    sroffset: params.offset,
    srwhat: params.what,
    srinfo: params.info?.join('|'),
    srprop: params.prop?.join('|') || 'size|wordcount|timestamp|snippet',
    srinterwiki: params.interwiki,
    srenablerewrites: params.enablerewrites,
    srsort: params.sort,
  });

  return {
    searchinfo: response.query?.searchinfo,
    search: response.query?.search || [],
  };
}

/** Iterate through search results (paginated) */
export function listSearchResults(
  config: WikipediaClientConfig,
  query: string,
  params: Omit<SearchParams, 'search'> = {},
): AsyncGenerator<SearchResult, void, unknown> {
  return paginatedRequest<SearchQueryResponse, SearchResult>(
    config,
    {
      action: 'query',
      list: 'search',
      srsearch: query,
      srnamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      srlimit: params.limit || 'max',
      srwhat: params.what,
      srprop: params.prop?.join('|') || 'size|wordcount|timestamp|snippet',
      srsort: params.sort,
    },
    (response) => response.search || [],
  );
}

/** Collect all search results */
export async function getAllSearchResults(
  config: WikipediaClientConfig,
  query: string,
  params: Omit<SearchParams, 'search'> = {},
  maxResults?: number,
): Promise<SearchResult[]> {
  return collectPaginated<SearchQueryResponse, SearchResult>(
    config,
    {
      action: 'query',
      list: 'search',
      srsearch: query,
      srnamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      srlimit: params.limit || 'max',
      srprop: params.prop?.join('|') || 'size|wordcount|timestamp|snippet',
      srsort: params.sort,
    },
    (response) => response.search || [],
    maxResults,
  );
}

/** Get total number of search results */
export async function getSearchResultCount(
  config: WikipediaClientConfig,
  query: string,
  namespace?: Namespace | Namespace[],
): Promise<number> {
  const response = await search(config, query, {
    namespace,
    info: ['totalhits'],
    limit: 1,
  });

  return response.searchinfo?.totalhits || 0;
}

/** OpenSearch suggestions */
export async function openSearch(
  config: WikipediaClientConfig,
  query: string,
  params: Omit<OpenSearchParams, 'search'> = {},
): Promise<OpenSearchSuggestion> {
  const response = await makeRequest<OpenSearchSuggestion>(config, {
    action: 'opensearch',
    search: query,
    namespace: Array.isArray(params.namespace)
      ? params.namespace.join('|')
      : params.namespace ?? Namespace.Main,
    limit: params.limit || 10,
    profile: params.profile,
    redirects: params.redirects,
  });

  return response;
}

/** Get search suggestions (titles only) */
export async function getSuggestions(
  config: WikipediaClientConfig,
  query: string,
  limit: number = 10,
): Promise<string[]> {
  const [, titles] = await openSearch(config, query, { limit });
  return titles;
}

/** Prefix search */
export async function prefixSearch(
  config: WikipediaClientConfig,
  query: string,
  params: Omit<PrefixSearchParams, 'search'> = {},
): Promise<PrefixSearchResult[]> {
  interface PrefixSearchResponse {
    prefixsearch?: PrefixSearchResult[];
  }

  const response = await makeRequest<ApiResponse<PrefixSearchResponse>>(config, {
    action: 'query',
    list: 'prefixsearch',
    pssearch: query,
    psnamespace: Array.isArray(params.namespace)
      ? params.namespace.join('|')
      : params.namespace ?? Namespace.Main,
    pslimit: params.limit || 20,
    psoffset: params.offset,
    psprofile: params.profile,
  });

  return response.query?.prefixsearch || [];
}

/** Search by geographic coordinates */
export async function geoSearch(
  config: WikipediaClientConfig,
  params: GeoSearchParams,
): Promise<GeoSearchResult[]> {
  interface GeoSearchResponse {
    geosearch?: GeoSearchResult[];
  }

  const queryParams: Record<string, unknown> = {
    action: 'query',
    list: 'geosearch',
    gslimit: params.limit || 50,
    gsradius: params.radius || 10000,
    gsmaxdim: params.maxdim,
    gsglobe: params.globe,
    gsnamespace: Array.isArray(params.namespace)
      ? params.namespace.join('|')
      : params.namespace ?? Namespace.Main,
    gsprop: params.prop?.join('|'),
    gsprimary: params.primary,
  };

  if (params.coord) {
    queryParams.gscoord = `${params.coord.lat}|${params.coord.lon}`;
  } else if (params.page) {
    queryParams.gspage = params.page;
  } else if (params.bbox) {
    queryParams.gsbbox = params.bbox;
  }

  const response = await makeRequest<ApiResponse<GeoSearchResponse>>(config, queryParams);

  return response.query?.geosearch || [];
}

/** Search for pages near a location */
export async function searchNearLocation(
  config: WikipediaClientConfig,
  lat: number,
  lon: number,
  radiusMeters: number = 10000,
  limit: number = 50,
): Promise<GeoSearchResult[]> {
  return geoSearch(config, {
    coord: { lat, lon },
    radius: radiusMeters,
    limit,
    prop: ['type', 'name', 'country', 'region'],
  });
}

/** Search for pages near another page */
export async function searchNearPage(
  config: WikipediaClientConfig,
  pageTitle: string,
  radiusMeters: number = 10000,
  limit: number = 50,
): Promise<GeoSearchResult[]> {
  return geoSearch(config, {
    page: pageTitle,
    radius: radiusMeters,
    limit,
    prop: ['type', 'name', 'country', 'region'],
  });
}

/** Full-text search with snippets */
export async function fullTextSearch(
  config: WikipediaClientConfig,
  query: string,
  options: {
    namespace?: Namespace | Namespace[];
    limit?: number;
    sortByRelevance?: boolean;
  } = {},
): Promise<{
  results: SearchResult[];
  totalHits: number;
  suggestion?: string;
}> {
  const response = await search(config, query, {
    namespace: options.namespace,
    limit: options.limit || 20,
    info: ['totalhits', 'suggestion'],
    prop: ['size', 'wordcount', 'timestamp', 'snippet', 'titlesnippet', 'sectionsnippet'],
    sort: options.sortByRelevance === false ? 'none' : 'relevance',
  });

  return {
    results: response.search,
    totalHits: response.searchinfo?.totalhits || 0,
    suggestion: response.searchinfo?.suggestion,
  };
}
