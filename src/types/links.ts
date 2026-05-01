/**
 * Types for Wikipedia links (internal, external, interwiki, language)
 */

import { Namespace } from './core';
import type { PageIdentifier, WikiTimestamp } from './core';

/** Internal wiki link */
export interface WikiLink extends PageIdentifier {
  exists?: boolean;
}

/** External link on a page */
export interface ExternalLink {
  url: string;
  protocol?: string;
}

/** Interwiki link */
export interface InterwikiLink {
  prefix: string;
  title: string;
  url?: string;
}

/** Language link (interlanguage) */
export interface LanguageLink {
  lang: string;
  url: string;
  langname: string;
  autonym: string;
  title: string;
}

/** Page linking to another page (backlink) */
export interface Backlink extends PageIdentifier {
  redirect?: boolean;
}

/** Page that a given page links to */
export interface PageLink extends PageIdentifier {
  exists?: boolean;
}

/** Redirect to a page */
export interface PageRedirect extends PageIdentifier {
  fragment?: string;
}

/** Parameters for querying internal links */
export interface LinksParams {
  /** Namespace filter */
  namespace?: Namespace | Namespace[];
  /** Maximum to return */
  limit?: number;
  /** Titles to filter */
  titles?: string[];
  /** Direction */
  dir?: 'ascending' | 'descending';
  /** Continuation token */
  continue?: string;
}

/** Parameters for querying external links */
export interface ExtLinksParams {
  /** Maximum to return */
  limit?: number;
  /** Protocol filter */
  protocol?: string;
  /** URL query string */
  query?: string;
  /** Expand protocol-relative URLs */
  expandurl?: boolean;
  /** Continuation token */
  continue?: string;
}

/** Parameters for querying interwiki links */
export interface IWLinksParams {
  /** Prefix filter */
  prefix?: string;
  /** Title filter */
  title?: string;
  /** Direction */
  dir?: 'ascending' | 'descending';
  /** Maximum to return */
  limit?: number;
  /** Properties to return */
  prop?: Array<'url'>;
  /** Continuation token */
  continue?: string;
}

/** Parameters for querying language links */
export interface LangLinksParams {
  /** Maximum to return */
  limit?: number;
  /** Language codes to filter */
  lang?: string;
  /** Title in specified language */
  title?: string;
  /** Direction */
  dir?: 'ascending' | 'descending';
  /** Include language info */
  inlanguagecode?: string;
  /** Properties to return */
  prop?: Array<'url' | 'langname' | 'autonym'>;
  /** Continuation token */
  continue?: string;
}

/** Parameters for querying backlinks */
export interface BacklinksParams {
  /** Title to find links to */
  title?: string;
  /** Page ID to find links to */
  pageid?: number;
  /** Namespace filter */
  namespace?: Namespace | Namespace[];
  /** Direction */
  dir?: 'ascending' | 'descending';
  /** Filter redirects */
  filterredir?: 'all' | 'nonredirects' | 'redirects';
  /** Maximum to return */
  limit?: number;
  /** Include redirect sources */
  redirect?: boolean;
  /** Continuation token */
  continue?: string;
}

/** Parameters for querying pages linking here */
export interface LinksHereParams {
  /** Properties to return */
  prop?: Array<'pageid' | 'title' | 'redirect'>;
  /** Namespace filter */
  namespace?: Namespace | Namespace[];
  /** Show filters */
  show?: Array<'redirect' | '!redirect'>;
  /** Maximum to return */
  limit?: number;
  /** Continuation token */
  continue?: string;
}

/** Parameters for querying redirects */
export interface RedirectsParams {
  /** Properties to return */
  prop?: Array<'pageid' | 'title' | 'fragment'>;
  /** Namespace filter */
  namespace?: Namespace | Namespace[];
  /** Show filters */
  show?: Array<'fragment' | '!fragment'>;
  /** Maximum to return */
  limit?: number;
  /** Continuation token */
  continue?: string;
}

/** All links list parameters */
export interface AllLinksParams {
  /** Start from this title */
  from?: string;
  /** End at this title */
  to?: string;
  /** Prefix filter */
  prefix?: string;
  /** Namespace of the link target */
  namespace?: Namespace;
  /** Maximum to return */
  limit?: number;
  /** Direction */
  dir?: 'ascending' | 'descending';
  /** Properties to return */
  prop?: Array<'ids' | 'title'>;
  /** Only show unique targets */
  unique?: boolean;
  /** Continuation token */
  continue?: string;
}

/** Entry from alllinks list */
export interface AllLinksEntry {
  fromid?: number;
  ns: Namespace;
  title: string;
}
