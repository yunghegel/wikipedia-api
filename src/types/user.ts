/**
 * Types for Wikipedia users and contributions
 */

import { Namespace } from './core';
import type { WikiTimestamp, PageIdentifier, UserIdentifier } from './core';
import type { RevisionTag } from './revision';

/** User contribution entry */
export interface UserContribution {
  userid: number;
  user: string;
  pageid: number;
  revid: number;
  parentid: number;
  ns: Namespace;
  title: string;
  timestamp: WikiTimestamp;
  new?: boolean;
  minor?: boolean;
  top?: boolean;
  comment?: string;
  parsedcomment?: string;
  size?: number;
  sizediff?: number;
  tags?: RevisionTag[];
}

/** Parameters for user contributions query */
export interface UserContribsParams {
  /** Maximum to return */
  limit?: number;
  /** Start timestamp */
  start?: WikiTimestamp;
  /** End timestamp */
  end?: WikiTimestamp;
  /** User to query (can be multiple pipe-separated) */
  user?: string | string[];
  /** User IDs to query */
  userids?: number | number[];
  /** Username prefix */
  userprefix?: string;
  /** IP range */
  iprange?: string;
  /** Direction */
  dir?: 'newer' | 'older';
  /** Namespace filter */
  namespace?: Namespace | Namespace[];
  /** Properties to return */
  prop?: Array<
    | 'ids'
    | 'title'
    | 'timestamp'
    | 'comment'
    | 'parsedcomment'
    | 'size'
    | 'sizediff'
    | 'flags'
    | 'patrolled'
    | 'tags'
  >;
  /** Show filters */
  show?: Array<
    | 'minor'
    | '!minor'
    | 'patrolled'
    | '!patrolled'
    | 'autopatrolled'
    | '!autopatrolled'
    | 'top'
    | '!top'
    | 'new'
    | '!new'
  >;
  /** Tag filter */
  tag?: string;
  /** Continuation token */
  continue?: string;
}

/** User list entry */
export interface UserListEntry extends UserIdentifier {
  editcount?: number;
  registration?: WikiTimestamp;
  groups?: string[];
  implicitgroups?: string[];
  rights?: string[];
  blockid?: number;
  blockedby?: string;
  blockedbyid?: number;
  blockreason?: string;
  blockexpiry?: string;
  blockedtimestamp?: WikiTimestamp;
  hidden?: boolean;
  emailable?: boolean;
  gender?: 'male' | 'female' | 'unknown';
  centralids?: {
    CentralAuth?: number;
    local?: number;
  };
}

/** Parameters for users query */
export interface UsersParams {
  /** Usernames to query */
  users: string | string[];
  /** Properties to return */
  prop?: Array<
    | 'blockinfo'
    | 'groups'
    | 'groupmemberships'
    | 'implicitgroups'
    | 'rights'
    | 'editcount'
    | 'registration'
    | 'emailable'
    | 'gender'
    | 'centralids'
    | 'cancreate'
  >;
}

/** All users list parameters */
export interface AllUsersParams {
  /** Start from this user */
  from?: string;
  /** End at this user */
  to?: string;
  /** Prefix filter */
  prefix?: string;
  /** Direction */
  dir?: 'ascending' | 'descending';
  /** Group filter (include) */
  group?: string | string[];
  /** Group filter (exclude) */
  excludegroup?: string | string[];
  /** Rights filter */
  rights?: string | string[];
  /** Properties to return */
  prop?: Array<
    | 'blockinfo'
    | 'groups'
    | 'implicitgroups'
    | 'rights'
    | 'editcount'
    | 'registration'
    | 'centralids'
  >;
  /** Maximum to return */
  limit?: number;
  /** Only show users with edits */
  witheditsonly?: boolean;
  /** Only show active users */
  activeusers?: boolean;
  /** Attach edit counts of recent activity */
  attachedwiki?: string;
  /** Continuation token */
  continue?: string;
}

/** Block entry */
export interface BlockEntry {
  id: number;
  user?: string;
  userid?: number;
  by?: string;
  byid?: number;
  timestamp: WikiTimestamp;
  expiry: string;
  reason?: string;
  rangestart?: string;
  rangeend?: string;
  automatic?: boolean;
  anononly?: boolean;
  nocreate?: boolean;
  autoblock?: boolean;
  noemail?: boolean;
  hidden?: boolean;
  allowusertalk?: boolean;
  partial?: boolean;
  restrictions?: {
    pages?: PageIdentifier[];
    namespaces?: Namespace[];
  };
}

/** Parameters for blocks list */
export interface BlocksParams {
  /** Start timestamp */
  start?: WikiTimestamp;
  /** End timestamp */
  end?: WikiTimestamp;
  /** Direction */
  dir?: 'newer' | 'older';
  /** Block IDs to query */
  ids?: number | number[];
  /** Users to query */
  users?: string | string[];
  /** IP/range to query */
  ip?: string;
  /** Maximum to return */
  limit?: number;
  /** Properties to return */
  prop?: Array<
    | 'id'
    | 'user'
    | 'userid'
    | 'by'
    | 'byid'
    | 'timestamp'
    | 'expiry'
    | 'reason'
    | 'range'
    | 'flags'
    | 'restrictions'
  >;
  /** Show filters */
  show?: Array<
    | 'account'
    | '!account'
    | 'temp'
    | '!temp'
    | 'ip'
    | '!ip'
    | 'range'
    | '!range'
  >;
  /** Continuation token */
  continue?: string;
}

/** Current user info */
export interface CurrentUserInfo extends UserIdentifier {
  anon?: boolean;
  blockid?: number;
  blockedby?: string;
  blockedbyid?: number;
  blockreason?: string;
  blockedtimestamp?: WikiTimestamp;
  blockexpiry?: string;
  blockpartial?: boolean;
  groups: string[];
  groupmemberships?: Array<{
    group: string;
    expiry?: string;
  }>;
  implicitgroups: string[];
  rights: string[];
  changeablegroups?: {
    add: string[];
    remove: string[];
    'add-self': string[];
    'remove-self': string[];
  };
  options?: Record<string, string | number | boolean>;
  editcount: number;
  realname?: string;
  email?: string;
  emailauthenticated?: WikiTimestamp;
  registrationdate: WikiTimestamp;
  ratelimits?: Record<
    string,
    {
      user?: { hits: number; seconds: number };
      ip?: { hits: number; seconds: number };
      newbie?: { hits: number; seconds: number };
    }
  >;
  theoreticalratelimits?: Record<string, unknown>;
  latestcontrib?: WikiTimestamp;
  unreadcount?: number | string;
  centralids?: {
    CentralAuth?: number;
    local?: number;
  };
  attachedlocal?: {
    wiki: string;
    url: string;
    editcount: number;
    registration: WikiTimestamp;
  };
}

/** Parameters for userinfo query */
export interface UserInfoParams {
  /** Properties to return */
  prop?: Array<
    | 'blockinfo'
    | 'hasmsg'
    | 'groups'
    | 'groupmemberships'
    | 'implicitgroups'
    | 'rights'
    | 'changeablegroups'
    | 'options'
    | 'editcount'
    | 'ratelimits'
    | 'theoreticalratelimits'
    | 'email'
    | 'realname'
    | 'acceptlang'
    | 'registrationdate'
    | 'unreadcount'
    | 'centralids'
    | 'latestcontrib'
  >;
}
