/**
 * Types for Wikipedia search functionality
 */

import { Namespace } from './core';
import type { WikiTimestamp, PageIdentifier } from './core';

/** Search result entry */
export interface SearchResult extends PageIdentifier {
  /** Size in bytes */
  size?: number;
  /** Word count */
  wordcount?: number;
  /** Search snippet with highlighting */
  snippet?: string;
  /** Timestamp of last edit */
  timestamp?: WikiTimestamp;
  /** Title snippet with highlighting */
  titlesnippet?: string;
  /** Category snippet */
  categorysnippet?: string;
  /** Redirect title if this is a redirect match */
  redirecttitle?: string;
  /** Redirect snippet */
  redirectsnippet?: string;
  /** Section title if section match */
  sectiontitle?: string;
  /** Section snippet */
  sectionsnippet?: string;
  /** Is file match */
  isfilematch?: boolean;
  /** Interwiki prefix if from another wiki */
  interwikiprefix?: string;
  /** Extension data */
  extensiondata?: Record<string, unknown>;
}

/** Search info metadata */
export interface SearchInfo {
  totalhits?: number;
  suggestion?: string;
  suggestionsnippet?: string;
  rewrittenquery?: string;
}

/** Full search response */
export interface SearchResponse {
  searchinfo?: SearchInfo;
  search: SearchResult[];
}

/** Parameters for search queries */
export interface SearchParams {
  /** Search query string */
  search: string;
  /** Namespace filter */
  namespace?: Namespace | Namespace[] | '*';
  /** Maximum results to return */
  limit?: number;
  /** Offset for pagination */
  offset?: number;
  /** What to search */
  what?: 'title' | 'text' | 'nearmatch';
  /** Search info to return */
  info?: Array<'totalhits' | 'suggestion' | 'rewrittenquery'>;
  /** Properties to return */
  prop?: Array<
    | 'size'
    | 'wordcount'
    | 'timestamp'
    | 'snippet'
    | 'titlesnippet'
    | 'redirecttitle'
    | 'redirectsnippet'
    | 'sectiontitle'
    | 'sectionsnippet'
    | 'isfilematch'
    | 'categorysnippet'
    | 'score'
    | 'hasrelated'
    | 'extensiondata'
  >;
  /** Interwiki search */
  interwiki?: boolean;
  /** Enable rewrites */
  enablerewrites?: boolean;
  /** Sort order */
  sort?:
    | 'relevance'
    | 'just_match'
    | 'none'
    | 'incoming_links_asc'
    | 'incoming_links_desc'
    | 'last_edit_asc'
    | 'last_edit_desc'
    | 'create_timestamp_asc'
    | 'create_timestamp_desc';
  /** Backend to use */
  backend?: string;
  /** Query independent profile */
  qiprofile?: string;
}

/** OpenSearch suggestion */
export type OpenSearchSuggestion = [
  query: string,
  titles: string[],
  descriptions: string[],
  urls: string[],
];

/** Parameters for OpenSearch */
export interface OpenSearchParams {
  /** Search query */
  search: string;
  /** Namespace filter */
  namespace?: Namespace | Namespace[] | '*';
  /** Maximum results */
  limit?: number;
  /** Response format profile */
  profile?: 'strict' | 'normal' | 'fuzzy' | 'fast-fuzzy' | 'classic' | 'engine_autoselect';
  /** Include redirects */
  redirects?: 'return' | 'resolve';
  /** Format (json or xml) */
  format?: 'json' | 'xml';
  /** Warn on deprecated params */
  warningsaserror?: boolean;
}

/** Prefix search result */
export interface PrefixSearchResult extends PageIdentifier {
  index: number;
}

/** Parameters for prefix search */
export interface PrefixSearchParams {
  /** Search query */
  search: string;
  /** Namespace filter */
  namespace?: Namespace | Namespace[];
  /** Maximum results */
  limit?: number;
  /** Offset for pagination */
  offset?: number;
  /** Search profile */
  profile?: 'strict' | 'normal' | 'fuzzy' | 'fast-fuzzy' | 'classic' | 'engine_autoselect';
}

/** GeoSearch result */
export interface GeoSearchResult extends PageIdentifier {
  lat: number;
  lon: number;
  dist?: number;
  primary?: boolean;
  type?: string;
  name?: string;
  dim?: number;
  country?: string;
  region?: string;
  globe?: string;
}

/** Parameters for GeoSearch */
export interface GeoSearchParams {
  /** Search coordinates */
  coord?: { lat: number; lon: number };
  /** Page to get coordinates from */
  page?: string;
  /** Bounding box (pipe-separated: top|left|bottom|right) */
  bbox?: string;
  /** Search radius in meters */
  radius?: number;
  /** Maximum results */
  limit?: number;
  /** Maximum distance in meters */
  maxdim?: number;
  /** Globe to search */
  globe?: 'earth' | string;
  /** Namespace filter */
  namespace?: Namespace | Namespace[];
  /** Properties to return */
  prop?: Array<'type' | 'name' | 'dim' | 'country' | 'region' | 'globe'>;
  /** Primary coordinate type filter */
  primary?: 'primary' | 'secondary' | 'all';
}
