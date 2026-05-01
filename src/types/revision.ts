/**
 * Types for Wikipedia page revisions
 */

import type { WikiTimestamp, ContentModel, ContentFormat, UserIdentifier } from './core';

/** Revision visibility flags */
export interface RevisionVisibility {
  sha1hidden?: boolean;
  texthidden?: boolean;
  commenthidden?: boolean;
  userhidden?: boolean;
}

/** Revision slot content */
export interface RevisionSlot {
  size: number;
  sha1: string;
  contentmodel: ContentModel;
  contentformat: ContentFormat;
  content?: string;
}

/** Revision slots container */
export interface RevisionSlots {
  main: RevisionSlot;
  [slotName: string]: RevisionSlot;
}

/** Revision tags */
export type RevisionTag =
  | 'mw-rollback'
  | 'mw-undo'
  | 'mw-manual-revert'
  | 'mw-reverted'
  | 'mw-blank'
  | 'mw-replace'
  | 'mw-new-redirect'
  | 'mw-removed-redirect'
  | 'mw-changed-redirect-target'
  | 'visualeditor'
  | 'visualeditor-wikitext'
  | 'mobile edit'
  | 'mobile web edit'
  | 'mobile app edit'
  | string;

/** Full revision information */
export interface Revision extends RevisionVisibility {
  revid: number;
  parentid: number;
  minor?: boolean;
  user?: string;
  userid?: number;
  anon?: boolean;
  timestamp: WikiTimestamp;
  size: number;
  sha1?: string;
  roles?: string[];
  slots?: RevisionSlots;
  comment?: string;
  parsedcomment?: string;
  tags: RevisionTag[];
  contentmodel?: ContentModel;
  contentformat?: ContentFormat;
  content?: string;
}

/** Revision with diff information */
export interface RevisionWithDiff extends Revision {
  diff?: {
    from: number;
    to: number;
    body: string;
  };
}

/** Deleted revision (for admins) */
export interface DeletedRevision extends Revision {
  archivename?: string;
  deleted?: number;
}

/** Revision comparison result */
export interface RevisionCompare {
  fromid: number;
  fromrevid: number;
  fromns: number;
  fromtitle: string;
  toid: number;
  torevid: number;
  tons: number;
  totitle: string;
  body: string;
}

/** Contributor to a page */
export interface Contributor extends Partial<UserIdentifier> {
  name: string;
  userid?: number;
  anon?: boolean;
}

/** Parameters for fetching revisions */
export interface RevisionQueryParams {
  /** Properties to fetch */
  props?: Array<
    | 'ids'
    | 'flags'
    | 'timestamp'
    | 'user'
    | 'userid'
    | 'size'
    | 'slotsize'
    | 'sha1'
    | 'slotsha1'
    | 'contentmodel'
    | 'comment'
    | 'parsedcomment'
    | 'content'
    | 'tags'
    | 'roles'
    | 'parsetree'
  >;
  /** Slot to fetch content from */
  slots?: 'main' | '*' | string;
  /** Maximum revisions to return */
  limit?: number;
  /** Start timestamp */
  start?: WikiTimestamp;
  /** End timestamp */
  end?: WikiTimestamp;
  /** Revision IDs to fetch */
  revids?: number[];
  /** Direction: newer or older */
  dir?: 'newer' | 'older';
  /** Filter by user */
  user?: string;
  /** Exclude user */
  excludeuser?: string;
  /** Filter by tag */
  tag?: string;
  /** Continuation token */
  continue?: string;
}
