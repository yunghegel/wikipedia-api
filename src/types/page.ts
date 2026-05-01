/**
 * Comprehensive page type combining all aspects of a Wikipedia page
 */

import type {
  PageIdentifier,
  PageInfo,
  PageProtection,
  Namespace,
  WikiTimestamp,
} from './core';
import type { Revision } from './revision';
import type { PageCategory, CategoryInfo } from './category';
import type {
  WikiLink,
  ExternalLink,
  InterwikiLink,
  LanguageLink,
  Backlink,
  PageRedirect,
} from './links';
import type { PageImage, ImageInfo } from './image';
import type { PageTemplate, TransclusionTarget } from './template';
import type { PageProperties, GeoCoordinates } from './pageprops';
import type { ParseResult, PageExtract } from './parse';
import type { Contributor } from './revision';

/** Complete Wikipedia page with all available data */
export interface WikipediaPage extends PageIdentifier {
  /** Page content model */
  contentmodel?: string;

  /** Page language */
  pagelanguage?: string;

  /** Language direction */
  pagelanguagedir?: 'ltr' | 'rtl';

  /** Last touched timestamp */
  touched?: WikiTimestamp;

  /** Latest revision ID */
  lastrevid?: number;

  /** Page length in bytes */
  length?: number;

  /** URL information */
  fullurl?: string;
  editurl?: string;
  canonicalurl?: string;

  /** Display title (may differ from title) */
  displaytitle?: string;

  /** Protection settings */
  protection?: PageProtection[];
  restrictiontypes?: string[];

  /** Number of watchers */
  watchers?: number;
  visitingwatchers?: number;

  /** Page is missing (doesn't exist) */
  missing?: boolean;

  /** Page is a redirect */
  redirect?: boolean;

  /** Revisions */
  revisions?: Revision[];

  /** Categories this page belongs to */
  categories?: PageCategory[];

  /** Category info (if this page is a category) */
  categoryinfo?: CategoryInfo;

  /** Contributors */
  contributors?: Contributor[];

  /** Geographic coordinates */
  coordinates?: GeoCoordinates[];

  /** External links */
  extlinks?: ExternalLink[];

  /** Pages using this file (if file page) */
  fileusage?: PageIdentifier[];

  /** Image/file info (if file page) */
  imageinfo?: ImageInfo[];

  /** Images/files on this page */
  images?: PageImage[];

  /** Interwiki links */
  iwlinks?: InterwikiLink[];

  /** Language links */
  langlinks?: LanguageLink[];

  /** Internal links */
  links?: WikiLink[];

  /** Pages linking here */
  linkshere?: Backlink[];

  /** Page properties */
  pageprops?: PageProperties;

  /** Redirects to this page */
  redirects?: PageRedirect[];

  /** Templates used */
  templates?: PageTemplate[];

  /** Pages transcluding this */
  transcludedin?: TransclusionTarget[];

  /** Parsed content */
  parse?: ParseResult;

  /** Text extract */
  extract?: string;

  /** Thumbnail image */
  thumbnail?: {
    source: string;
    width: number;
    height: number;
  };

  /** Original image */
  original?: {
    source: string;
    width: number;
    height: number;
  };

  /** Page image filename */
  pageimage?: string;

  /** Short description */
  description?: string;

  /** Description source */
  descriptionsource?: string;

  /** Terms from Wikidata */
  terms?: {
    alias?: string[];
    description?: string[];
    label?: string[];
  };
}

/** Lightweight page summary for lists */
export interface PageSummary extends PageIdentifier {
  extract?: string;
  thumbnail?: {
    source: string;
    width: number;
    height: number;
  };
  description?: string;
  coordinates?: {
    lat: number;
    lon: number;
  };
}

/** All pages list parameters */
export interface AllPagesParams {
  /** Start from this title */
  from?: string;
  /** Continue from this title */
  continue?: string;
  /** End at this title */
  to?: string;
  /** Prefix filter */
  prefix?: string;
  /** Namespace */
  namespace?: Namespace;
  /** Filter redirects */
  filterredir?: 'all' | 'redirects' | 'nonredirects';
  /** Minimum page size */
  minsize?: number;
  /** Maximum page size */
  maxsize?: number;
  /** Protection type filter */
  prtype?: ('edit' | 'move' | 'upload')[];
  /** Protection level filter */
  prlevel?: string[];
  /** Protection filter */
  prfiltercascade?: 'all' | 'cascading' | 'noncascading';
  /** Language filter */
  filterlanglinks?: 'all' | 'withlanglinks' | 'withoutlanglinks';
  /** Direction */
  dir?: 'ascending' | 'descending';
  /** Maximum results */
  limit?: number;
  /** Filter by expiry */
  prexpiry?: 'all' | 'definite' | 'indefinite';
}

/** All pages result entry */
export interface AllPagesEntry extends PageIdentifier {
  /** The page ID */
  pageid: number;
}

/** Protected titles parameters */
export interface ProtectedTitlesParams {
  /** Namespace filter */
  namespace?: Namespace | Namespace[];
  /** Protection level filter */
  level?: string[];
  /** Maximum to return */
  limit?: number;
  /** Direction */
  dir?: 'newer' | 'older';
  /** Start timestamp */
  start?: WikiTimestamp;
  /** End timestamp */
  end?: WikiTimestamp;
  /** Properties to return */
  prop?: Array<'timestamp' | 'user' | 'userid' | 'comment' | 'parsedcomment' | 'expiry' | 'level'>;
  /** Continuation token */
  continue?: string;
}

/** Protected title entry */
export interface ProtectedTitle extends PageIdentifier {
  timestamp?: WikiTimestamp;
  user?: string;
  userid?: number;
  comment?: string;
  parsedcomment?: string;
  expiry?: string;
  level?: string;
}

/** Query page types (special queries) */
export type QueryPageType =
  | 'Ancientpages'
  | 'BrokenRedirects'
  | 'Deadendpages'
  | 'DisambiguationPageLinks'
  | 'DisambiguationPages'
  | 'DoubleRedirects'
  | 'Fewestrevisions'
  | 'GadgetUsage'
  | 'GloballyWantedFiles'
  | 'ListDuplicatedFiles'
  | 'Listredirects'
  | 'Lonelypages'
  | 'Longpages'
  | 'MediaStatistics'
  | 'MostGloballyLinkedFiles'
  | 'Mostcategories'
  | 'Mostimages'
  | 'Mostinterwikis'
  | 'Mostlinked'
  | 'Mostlinkedcategories'
  | 'Mostlinkedtemplates'
  | 'Mostrevisions'
  | 'Shortpages'
  | 'Uncategorizedcategories'
  | 'Uncategorizedimages'
  | 'Uncategorizedpages'
  | 'Uncategorizedtemplates'
  | 'UnconnectedPages'
  | 'Unusedcategories'
  | 'Unusedimages'
  | 'Unusedtemplates'
  | 'Unwatchedpages'
  | 'Wantedcategories'
  | 'Wantedfiles'
  | 'Wantedpages'
  | 'Wantedtemplates'
  | 'Withoutinterwiki';

/** Query page parameters */
export interface QueryPageParams {
  /** Query page type */
  page: QueryPageType;
  /** Maximum to return */
  limit?: number;
  /** Offset */
  offset?: number;
}

/** Query page result */
export interface QueryPageResult extends PageIdentifier {
  value?: string | number;
  timestamp?: WikiTimestamp;
}
