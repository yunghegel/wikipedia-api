/**
 * Types for Wikipedia recent changes and log events
 */

import { Namespace } from './core';
import type { WikiTimestamp, PageIdentifier } from './core';
import type { RevisionTag } from './revision';

/** Recent change type */
export type RecentChangeType =
  | 'edit'
  | 'new'
  | 'log'
  | 'categorize'
  | 'external';

/** Recent change entry */
export interface RecentChange extends PageIdentifier {
  type: RecentChangeType;
  rcid: number;
  revid?: number;
  old_revid?: number;
  user?: string;
  userid?: number;
  anon?: boolean;
  bot?: boolean;
  new?: boolean;
  minor?: boolean;
  oldlen?: number;
  newlen?: number;
  timestamp: WikiTimestamp;
  comment?: string;
  parsedcomment?: string;
  redirect?: boolean;
  patrolled?: boolean;
  unpatrolled?: boolean;
  autopatrolled?: boolean;
  logid?: number;
  logtype?: string;
  logaction?: string;
  logparams?: Record<string, unknown>;
  tags?: RevisionTag[];
  sha1?: string;
  sha1hidden?: boolean;
  commenthidden?: boolean;
  userhidden?: boolean;
  suppressed?: boolean;
}

/** Parameters for recent changes query */
export interface RecentChangesParams {
  /** Start timestamp */
  start?: WikiTimestamp;
  /** End timestamp */
  end?: WikiTimestamp;
  /** Direction */
  dir?: 'newer' | 'older';
  /** Namespace filter */
  namespace?: Namespace | Namespace[];
  /** User filter */
  user?: string;
  /** Exclude user */
  excludeuser?: string;
  /** Tag filter */
  tag?: string;
  /** Properties to return */
  prop?: Array<
    | 'user'
    | 'userid'
    | 'comment'
    | 'parsedcomment'
    | 'flags'
    | 'timestamp'
    | 'title'
    | 'ids'
    | 'sizes'
    | 'redirect'
    | 'patrolled'
    | 'loginfo'
    | 'tags'
    | 'sha1'
  >;
  /** Show filters */
  show?: Array<
    | 'minor'
    | '!minor'
    | 'bot'
    | '!bot'
    | 'anon'
    | '!anon'
    | 'redirect'
    | '!redirect'
    | 'patrolled'
    | '!patrolled'
    | 'unpatrolled'
    | 'autopatrolled'
    | '!autopatrolled'
  >;
  /** Maximum to return */
  limit?: number;
  /** Change type filter */
  type?: RecentChangeType | RecentChangeType[];
  /** Only return changes from top revision */
  toponly?: boolean;
  /** Title filter */
  title?: string;
  /** Continuation token */
  continue?: string;
}

/** Log event type */
export type LogType =
  | 'block'
  | 'protect'
  | 'rights'
  | 'delete'
  | 'upload'
  | 'move'
  | 'import'
  | 'patrol'
  | 'merge'
  | 'suppress'
  | 'tag'
  | 'managetags'
  | 'contentmodel'
  | 'newusers'
  | 'interwiki'
  | 'renameuser'
  | 'globalauth'
  | 'gblblock'
  | 'gblrights'
  | 'abusefilter'
  | 'pagetriage-curation'
  | 'pagetriage-deletion'
  | 'thanks'
  | 'usermerge'
  | 'massmessage'
  | 'pagelang'
  | string;

/** Log event entry */
export interface LogEvent {
  logid: number;
  ns: Namespace;
  title: string;
  pageid?: number;
  logpage?: number;
  type: LogType;
  action: string;
  user?: string;
  userid?: number;
  anon?: boolean;
  timestamp: WikiTimestamp;
  comment?: string;
  parsedcomment?: string;
  params?: LogEventParams;
  tags?: RevisionTag[];
  userhidden?: boolean;
  commenthidden?: boolean;
  actionhidden?: boolean;
}

/** Log event parameters (varies by type) */
export interface LogEventParams {
  /** Block params */
  duration?: string;
  flags?: string[];
  sitewide?: boolean;
  expiry?: string;

  /** Move params */
  target_ns?: Namespace;
  target_title?: string;
  suppressredirect?: boolean;

  /** Delete params */
  ids?: number[];
  old?: { bitmask: number; content: string };
  new?: { bitmask: number; content: string };

  /** Protection params */
  description?: string;
  cascade?: boolean;
  details?: Array<{
    type: string;
    level: string;
    expiry: string;
  }>;

  /** Upload params */
  img_sha1?: string;
  img_timestamp?: WikiTimestamp;

  /** Rights params */
  oldgroups?: string[];
  newgroups?: string[];
  oldmetadata?: Array<{ group: string; expiry?: string }>;
  newmetadata?: Array<{ group: string; expiry?: string }>;

  /** Merge params */
  dest_ns?: Namespace;
  dest_title?: string;
  mergepoint?: WikiTimestamp;

  /** New user params */
  userid?: number;

  /** Tag params */
  tag?: string;
  logid?: number;
  revid?: number;
  tagsAdded?: string[];
  tagsRemoved?: string[];

  /** Other params */
  [key: string]: unknown;
}

/** Parameters for log events query */
export interface LogEventsParams {
  /** Properties to return */
  prop?: Array<
    | 'ids'
    | 'title'
    | 'type'
    | 'user'
    | 'userid'
    | 'timestamp'
    | 'comment'
    | 'parsedcomment'
    | 'details'
    | 'tags'
  >;
  /** Log type filter */
  type?: LogType;
  /** Log action filter */
  action?: string;
  /** Start timestamp */
  start?: WikiTimestamp;
  /** End timestamp */
  end?: WikiTimestamp;
  /** Direction */
  dir?: 'newer' | 'older';
  /** User filter */
  user?: string;
  /** Title filter */
  title?: string;
  /** Namespace filter */
  namespace?: Namespace | Namespace[];
  /** Prefix filter */
  prefix?: string;
  /** Tag filter */
  tag?: string;
  /** Maximum to return */
  limit?: number;
  /** Continuation token */
  continue?: string;
}
