/**
 * Types for Wikipedia page properties
 */

import { Namespace } from './core';
import type { WikiTimestamp, PageIdentifier } from './core';

/** Common page properties */
export interface PageProperties {
  /** Wikidata item ID */
  wikibase_item?: string;
  /** Is disambiguation page */
  disambiguation?: string;
  /** Default sort key */
  defaultsort?: string;
  /** Page image */
  page_image?: string;
  /** Page image (free) */
  page_image_free?: string;
  /** Short description */
  'wikibase-shortdesc'?: string;
  /** Display title */
  displaytitle?: string;
  /** Number of page watchers */
  notoc?: string;
  /** No gallery */
  nogallery?: string;
  /** Force TOC */
  forcetoc?: string;
  /** Hidden category */
  hiddencat?: string;
  /** Disambiguation */
  expected_unconnected_page?: string;
  /** Additional properties */
  [key: string]: string | undefined;
}

/** Page with properties */
export interface PageWithProperties extends PageIdentifier {
  pageprops?: PageProperties;
}

/** Parameters for pageprops query */
export interface PagePropsParams {
  /** Properties to return (empty = all) */
  prop?: string[];
  /** Continuation token */
  continue?: string;
}

/** Page prop names result */
export interface PagePropName {
  propname: string;
}

/** Parameters for pagepropnames list */
export interface PagePropNamesParams {
  /** Maximum to return */
  limit?: number;
  /** Continuation token */
  continue?: string;
}

/** Pages with property parameters */
export interface PagesWithPropParams {
  /** Property name */
  propname: string;
  /** Property value */
  propvalue?: string;
  /** Maximum to return */
  limit?: number;
  /** Direction */
  dir?: 'ascending' | 'descending';
  /** Continuation token */
  continue?: string;
}

/** Page with specific property */
export interface PageWithProp extends PageIdentifier {
  value?: string;
}

/** Geographic coordinates on a page */
export interface GeoCoordinates {
  lat: number;
  lon: number;
  primary?: boolean;
  globe?: string;
  dim?: number;
  type?: string;
  name?: string;
  country?: string;
  region?: string;
}

/** Page with coordinates */
export interface PageWithCoordinates extends PageIdentifier {
  coordinates?: GeoCoordinates[];
}

/** Parameters for coordinates query */
export interface CoordinatesParams {
  /** Maximum to return */
  limit?: number;
  /** Properties to return */
  prop?: Array<'type' | 'name' | 'dim' | 'country' | 'region' | 'globe'>;
  /** Only primary coordinate */
  primary?: 'primary' | 'secondary' | 'all';
  /** Continuation token */
  continue?: string;
}

/** Wikibase entity usage */
export interface WikibaseEntityUsage {
  /** Entity ID (Q-number) */
  id: string;
  /** Aspect of usage */
  aspect: 'S' | 'L' | 'T' | 'X' | 'O' | string;
}

/** Page with Wikibase usage */
export interface PageWithWikibaseUsage extends PageIdentifier {
  wbentityusage?: Record<string, { aspects: string[] }>;
}

/** Parameters for Wikibase entity usage query */
export interface WikibaseEntityUsageParams {
  /** Properties to return */
  prop?: Array<'url'>;
  /** Aspect filter */
  aspect?: Array<'S' | 'L' | 'T' | 'X' | 'O'>;
  /** Entity filter */
  entities?: string[];
  /** Maximum to return */
  limit?: number;
  /** Continuation token */
  continue?: string;
}

/** Page assessment info (for WikiProjects) */
export interface PageAssessment {
  [wikiproject: string]: {
    class: string;
    importance: string;
  };
}

/** Page with assessments */
export interface PageWithAssessments extends PageIdentifier {
  pageassessments?: PageAssessment;
}

/** Random page result */
export interface RandomPage extends PageIdentifier {
  id?: number;
}

/** Parameters for random pages */
export interface RandomParams {
  /** Namespace filter */
  namespace?: Namespace | Namespace[];
  /** Filter redirects */
  filterredir?: 'all' | 'redirects' | 'nonredirects';
  /** Maximum to return */
  limit?: number;
  /** Continuation token */
  continue?: string;
}
