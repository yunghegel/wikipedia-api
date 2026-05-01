/**
 * Types for Wikipedia categories
 */

import { Namespace } from './core';
import type { WikiTimestamp, PageIdentifier } from './core';

/** Category information for a page */
export interface PageCategory {
  ns: Namespace.Category;
  title: string;
  sortkey?: string;
  sortkeyprefix?: string;
  timestamp?: WikiTimestamp;
  hidden?: boolean;
}

/** Category metadata */
export interface CategoryInfo {
  size: number;
  pages: number;
  files: number;
  subcats: number;
  hidden?: boolean;
}

/** Category member types */
export type CategoryMemberType = 'page' | 'subcat' | 'file';

/** A member of a category */
export interface CategoryMember extends PageIdentifier {
  sortkey?: string;
  sortkeyprefix?: string;
  type?: CategoryMemberType;
  timestamp?: WikiTimestamp;
}

/** Parameters for querying category members */
export interface CategoryMembersParams {
  /** Category title (with or without "Category:" prefix) */
  title?: string;
  /** Category page ID */
  pageid?: number;
  /** Properties to return */
  prop?: Array<'ids' | 'title' | 'sortkey' | 'sortkeyprefix' | 'type' | 'timestamp'>;
  /** Namespace filter */
  namespace?: Namespace | Namespace[];
  /** Member types to include */
  type?: CategoryMemberType | CategoryMemberType[];
  /** Maximum to return */
  limit?: number;
  /** Sort direction */
  sort?: 'sortkey' | 'timestamp';
  dir?: 'asc' | 'desc' | 'ascending' | 'descending';
  /** Start from this sortkey */
  start?: string;
  /** End at this sortkey */
  end?: string;
  /** Start from this sortkey prefix */
  starthexsortkey?: string;
  /** End at this sortkey prefix */
  endhexsortkey?: string;
  /** Start timestamp (when sort=timestamp) */
  startsortkeyprefix?: string;
  /** Continuation token */
  continue?: string;
}

/** Parameters for querying categories of a page */
export interface PageCategoriesParams {
  /** Properties to return */
  prop?: Array<'sortkey' | 'timestamp' | 'hidden'>;
  /** Show only these types */
  show?: Array<'hidden' | '!hidden'>;
  /** Maximum to return */
  limit?: number;
  /** Categories to filter by */
  categories?: string[];
  /** Continuation token */
  continue?: string;
}

/** All categories list parameters */
export interface AllCategoriesParams {
  /** Start from this category */
  from?: string;
  /** End at this category */
  to?: string;
  /** Prefix filter */
  prefix?: string;
  /** Direction */
  dir?: 'ascending' | 'descending';
  /** Minimum members */
  min?: number;
  /** Maximum members */
  max?: number;
  /** Maximum to return */
  limit?: number;
  /** Properties to return */
  prop?: Array<'size' | 'hidden'>;
  /** Continuation token */
  continue?: string;
}

/** Category from allcategories list */
export interface AllCategoriesEntry {
  category: string;
  size?: number;
  pages?: number;
  files?: number;
  subcats?: number;
  hidden?: boolean;
}
