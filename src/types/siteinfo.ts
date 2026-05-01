/**
 * Types for Wikipedia site information and metadata
 */

import { Namespace } from './core';
import type { InterwikiMap } from './core';

/** Site general information */
export interface SiteGeneralInfo {
  mainpage: string;
  base: string;
  sitename: string;
  logo: string;
  generator: string;
  phpversion: string;
  phpsapi: string;
  dbtype: string;
  dbversion: string;
  externalimages?: string[];
  langconversion?: boolean;
  linkconversion?: boolean;
  titleconversion?: boolean;
  linkprefixcharset?: string;
  linkprefix?: string;
  linktrail: string;
  legaltitlechars: string;
  invalidusernamechars: string;
  fixedwidth?: boolean;
  rightscode: string;
  rights: string;
  rightspage?: string;
  rightsurl: string;
  casesensitivenames?: boolean;
  lang: string;
  dir: 'ltr' | 'rtl';
  fallback?: Array<{ code: string }>;
  variants?: Array<{ code: string; name: string }>;
  server: string;
  servername: string;
  script: string;
  scriptpath: string;
  articlepath: string;
  imagelimits?: Array<{ width: number; height: number }>;
  thumblimits?: number[];
  favicon: string;
  centralidlookupprovider?: string;
  allcentralidlookupproviders?: string[];
  maxuploadsize: number;
  misermode?: boolean;
  readonly?: boolean;
  readonlyreason?: string;
  writeapi?: boolean;
  uploadsenabled?: boolean;
  maxarticlesize: number;
  timezone: string;
  timeoffset: number;
  time: string;
  modifiedformats?: {
    [key: string]: string;
  };
  uploadwizard?: {
    [key: string]: string;
  };
}

/** Namespace info */
export interface NamespaceInfo {
  id: Namespace;
  case: 'first-letter' | 'case-sensitive';
  name: string;
  subpages?: boolean;
  canonical?: string;
  content?: boolean;
  nonincludable?: boolean;
  namespaceprotection?: string;
  defaultcontentmodel?: string;
}

/** Namespace alias */
export interface NamespaceAlias {
  id: Namespace;
  alias: string;
}

/** User group info */
export interface UserGroup {
  name: string;
  rights: string[];
  number?: number;
  add?: string[];
  remove?: string[];
  'add-self'?: string[];
  'remove-self'?: string[];
}

/** Statistics about the wiki */
export interface SiteStatistics {
  pages: number;
  articles: number;
  edits: number;
  images: number;
  users: number;
  activeusers: number;
  admins: number;
  jobs?: number;
  cirrussearch?: {
    contentWords?: number;
  };
}

/** Extension info */
export interface ExtensionInfo {
  type: string;
  name: string;
  namemsg?: string;
  description?: string;
  descriptionmsg?: string;
  author?: string;
  url?: string;
  version?: string;
  'vcs-system'?: string;
  'vcs-version'?: string;
  'vcs-url'?: string;
  'vcs-date'?: string;
  license?: string;
  'license-name'?: string;
  credits?: string;
}

/** File extension info */
export interface FileExtension {
  ext: string;
}

/** Magic word info */
export interface MagicWord {
  name: string;
  aliases: string[];
  'case-sensitive'?: boolean;
}

/** Language info */
export interface LanguageInfo {
  code: string;
  bcp47?: string;
  name: string;
  autonym?: string;
  dir?: 'ltr' | 'rtl';
}

/** Skin info */
export interface SkinInfo {
  code: string;
  default?: boolean;
  name: string;
  unusable?: boolean;
}

/** Extension tag info */
export interface ExtensionTag {
  name: string;
  displayname?: string;
  source?: boolean;
}

/** Function hook info */
export interface FunctionHook {
  name: string;
}

/** Library info */
export interface LibraryInfo {
  name: string;
  version: string;
}

/** Protocol list */
export type Protocol = 'bitcoin' | 'ftp' | 'ftps' | 'geo' | 'git' | 'gopher' | 'http' | 'https' | 'irc' | 'ircs' | 'magnet' | 'mailto' | 'mms' | 'news' | 'nntp' | 'redis' | 'sftp' | 'sip' | 'sips' | 'sms' | 'ssh' | 'svn' | 'tel' | 'telnet' | 'urn' | 'worldwind' | 'xmpp' | '//' | string;

/** Default options */
export type DefaultOption = Record<string, string | number | boolean>;

/** Complete site info response */
export interface SiteInfo {
  general?: SiteGeneralInfo;
  namespaces?: Record<string, NamespaceInfo>;
  namespacealiases?: NamespaceAlias[];
  specialpagealiases?: Array<{
    realname: string;
    aliases: string[];
  }>;
  magicwords?: MagicWord[];
  interwikimap?: InterwikiMap[];
  dbrepllag?: Array<{ host: string; lag: number }>;
  statistics?: SiteStatistics;
  usergroups?: UserGroup[];
  libraries?: LibraryInfo[];
  extensions?: ExtensionInfo[];
  fileextensions?: FileExtension[];
  rightsinfo?: {
    url: string;
    text: string;
  };
  restrictions?: {
    types: string[];
    levels: string[];
    cascadinglevels: string[];
    semiprotectedlevels: string[];
  };
  languages?: LanguageInfo[];
  languagevariants?: Record<string, { fallbacks: string[] }>;
  skins?: SkinInfo[];
  extensiontags?: string[];
  functionhooks?: string[];
  showhooks?: Record<string, string[]>;
  protocols?: Protocol[];
  defaultoptions?: DefaultOption;
  uploadsenabled?: boolean;
}

/** Parameters for siteinfo query */
export interface SiteInfoParams {
  /** Properties to return */
  prop?: Array<
    | 'general'
    | 'namespaces'
    | 'namespacealiases'
    | 'specialpagealiases'
    | 'magicwords'
    | 'interwikimap'
    | 'dbrepllag'
    | 'statistics'
    | 'usergroups'
    | 'libraries'
    | 'extensions'
    | 'fileextensions'
    | 'rightsinfo'
    | 'restrictions'
    | 'languages'
    | 'languagevariants'
    | 'skins'
    | 'extensiontags'
    | 'functionhooks'
    | 'showhooks'
    | 'variables'
    | 'protocols'
    | 'defaultoptions'
    | 'uploaddialog'
  >;
  /** Filter interwiki map */
  filteriw?: 'local' | '!local';
  /** Show all databases */
  showalldb?: boolean;
  /** Number of lag servers */
  numberingroup?: boolean;
  /** Include language code */
  inlanguagecode?: string;
}
