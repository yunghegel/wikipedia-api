/**
 * Types for Wikipedia templates
 */

import { Namespace } from './core';
import type { PageIdentifier } from './core';

/** Template used on a page */
export interface PageTemplate extends PageIdentifier {
  exists?: boolean;
}

/** Page that transcludes a template */
export interface TransclusionTarget extends PageIdentifier {
  redirect?: boolean;
}

/** Parameters for querying templates on a page */
export interface TemplatesParams {
  /** Namespace filter */
  namespace?: Namespace | Namespace[];
  /** Maximum to return */
  limit?: number;
  /** Template titles to filter */
  templates?: string[];
  /** Direction */
  dir?: 'ascending' | 'descending';
  /** Continuation token */
  continue?: string;
}

/** Parameters for querying pages transcluding a template */
export interface TranscludedinParams {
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

/** Parameters for embeddedin list */
export interface EmbeddedinParams {
  /** Title of the embedded page */
  title?: string;
  /** Page ID of the embedded page */
  pageid?: number;
  /** Namespace filter */
  namespace?: Namespace | Namespace[];
  /** Direction */
  dir?: 'ascending' | 'descending';
  /** Filter redirects */
  filterredir?: 'all' | 'nonredirects' | 'redirects';
  /** Maximum to return */
  limit?: number;
  /** Continuation token */
  continue?: string;
}

/** Embedded page reference */
export interface EmbeddedinResult extends PageIdentifier {
  redirect?: boolean;
}

/** All transclusions list parameters */
export interface AllTransclusionsParams {
  /** Start from this title */
  from?: string;
  /** End at this title */
  to?: string;
  /** Prefix filter */
  prefix?: string;
  /** Namespace filter */
  namespace?: Namespace;
  /** Only unique titles */
  unique?: boolean;
  /** Properties to return */
  prop?: Array<'ids' | 'title'>;
  /** Direction */
  dir?: 'ascending' | 'descending';
  /** Maximum to return */
  limit?: number;
  /** Continuation token */
  continue?: string;
}

/** Transclusion entry */
export interface AllTransclusionsEntry {
  fromid?: number;
  ns: Namespace;
  title: string;
}
