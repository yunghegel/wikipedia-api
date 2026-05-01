/**
 * Core types representing fundamental Wikipedia/MediaWiki entities
 */

/** Wikipedia namespace identifiers */
export enum Namespace {
  Main = 0,
  Talk = 1,
  User = 2,
  UserTalk = 3,
  Wikipedia = 4,
  WikipediaTalk = 5,
  File = 6,
  FileTalk = 7,
  MediaWiki = 8,
  MediaWikiTalk = 9,
  Template = 10,
  TemplateTalk = 11,
  Help = 12,
  HelpTalk = 13,
  Category = 14,
  CategoryTalk = 15,
  Portal = 100,
  Draft = 118,
  Module = 828,
}

/** Protection levels for pages */
export type ProtectionLevel = 'autoconfirmed' | 'sysop' | 'extendedconfirmed' | 'templateeditor';

/** Protection action types */
export type ProtectionAction = 'edit' | 'move' | 'upload' | 'create';

/** Content models */
export type ContentModel =
  | 'wikitext'
  | 'javascript'
  | 'json'
  | 'css'
  | 'text'
  | 'Scribunto'
  | 'sanitized-css';

/** Content formats */
export type ContentFormat =
  | 'text/x-wiki'
  | 'text/javascript'
  | 'application/json'
  | 'text/css'
  | 'text/plain';

/** Page protection information */
export interface PageProtection {
  type: ProtectionAction;
  level: ProtectionLevel;
  expiry: string;
  cascade?: boolean;
}

/** Basic page identifier */
export interface PageIdentifier {
  pageid: number;
  ns: Namespace;
  title: string;
}

/** Extended page information */
export interface PageInfo extends PageIdentifier {
  missing?: boolean;
  contentmodel: ContentModel;
  pagelanguage: string;
  pagelanguagehtmlcode: string;
  pagelanguagedir: 'ltr' | 'rtl';
  touched: string;
  lastrevid: number;
  length: number;
  protection: PageProtection[];
  restrictiontypes: ProtectionAction[];
  watchers?: number;
  visitingwatchers?: number;
  notificationtimestamp?: string;
  fullurl: string;
  editurl: string;
  canonicalurl: string;
  displaytitle?: string;
  varianttitles?: Record<string, string>;
}

/** Page with possible missing/invalid states */
export interface PageResult extends Partial<PageInfo> {
  pageid?: number;
  ns: Namespace;
  title: string;
  missing?: boolean;
  invalid?: boolean;
  invalidreason?: string;
  special?: boolean;
}

/** Normalized title mapping */
export interface NormalizedTitle {
  fromencoded?: boolean;
  from: string;
  to: string;
}

/** Redirect information */
export interface RedirectInfo {
  from: string;
  to: string;
  tofragment?: string;
}

/** Interwiki mapping */
export interface InterwikiMap {
  prefix: string;
  local?: boolean;
  trans?: boolean;
  language?: string;
  url: string;
  protorel?: boolean;
  extralanglink?: boolean;
  linktext?: string;
}

/** Timestamp in ISO 8601 format */
export type WikiTimestamp = string;

/** User identifier */
export interface UserIdentifier {
  userid: number;
  name: string;
}

/** Extended user information */
export interface UserInfo extends UserIdentifier {
  editcount: number;
  registration: WikiTimestamp;
  groups: string[];
  implicitgroups: string[];
  rights: string[];
  blockid?: number;
  blockedby?: string;
  blockedbyid?: number;
  blockreason?: string;
  blockexpiry?: string;
  gender: 'male' | 'female' | 'unknown';
  emailable?: boolean;
}

/** Continuation token for paginated results */
export interface ContinueToken {
  continue: string;
  [key: string]: string;
}

/** Standard API response wrapper */
export interface ApiResponse<T> {
  batchcomplete?: boolean;
  continue?: ContinueToken;
  query?: T;
  warnings?: Record<string, { warnings: string }>;
}

/** Error response from the API */
export interface ApiError {
  code: string;
  info: string;
  docref?: string;
}

/** Full error response */
export interface ApiErrorResponse {
  error: ApiError;
  servedby?: string;
}
