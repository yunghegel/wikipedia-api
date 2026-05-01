/**
 * Types for Wikipedia content parsing
 */

import { Namespace } from './core';
import type { WikiTimestamp, PageIdentifier } from './core';

/** Parsed page section */
export interface ParsedSection {
  toclevel: number;
  level: string;
  line: string;
  number: string;
  index: string;
  fromtitle: string;
  byteoffset: number;
  anchor: string;
  linkAnchor?: string;
}

/** Parsed internal link */
export interface ParsedLink extends PageIdentifier {
  exists: boolean;
  anchor?: string;
}

/** Parsed template usage */
export interface ParsedTemplate extends PageIdentifier {
  exists: boolean;
}

/** Parsed external link */
export interface ParsedExternalLink {
  url: string;
  rel?: string;
}

/** Parsed category */
export interface ParsedCategory {
  sortkey: string;
  category: string;
  hidden?: boolean;
}

/** Parsed language link */
export interface ParsedLangLink {
  lang: string;
  url: string;
  langname: string;
  autonym: string;
  title: string;
}

/** Parsed interwiki link */
export interface ParsedIWLink {
  prefix: string;
  url: string;
  title: string;
}

/** Parsed image in content */
export interface ParsedImage {
  name: string;
  url?: string;
}

/** Page property from parsing */
export interface ParsedProperty {
  name: string;
  value?: string;
}

/** Limit report entry */
export interface LimitReportEntry {
  name: string;
  value?: string | number;
  limit?: string | number;
}

/** Full parse result */
export interface ParseResult {
  title: string;
  pageid?: number;
  revid?: number;
  text?: string;
  langlinks?: ParsedLangLink[];
  categories?: ParsedCategory[];
  categorieshtml?: string;
  links?: ParsedLink[];
  templates?: ParsedTemplate[];
  images?: string[];
  externallinks?: string[];
  sections?: ParsedSection[];
  parsewarnings?: string[];
  parsewarningshtml?: string[];
  displaytitle?: string;
  subtitle?: string;
  headhtml?: string;
  modules?: string[];
  modulescripts?: string[];
  modulestyles?: string[];
  jsconfigvars?: Record<string, unknown>;
  encodedjsconfigvars?: string;
  indicators?: Record<string, string>;
  iwlinks?: ParsedIWLink[];
  wikitext?: string;
  properties?: ParsedProperty[];
  limitreportdata?: LimitReportEntry[];
  limitreporthtml?: string;
  parsetree?: string;
}

/** Structured content block types */
export type ContentBlockType = 'paragraph' | 'heading' | 'list' | 'list-item' | 'table' | 'citation' | 'image' | 'infobox';

/** A block of content within a section */
export interface ContentBlock {
  type: ContentBlockType;
  /** Text content of the block (plain text) */
  text: string;
  /** Original HTML content of the block */
  html?: string;
  /** Metadata for specific block types */
  metadata?: Record<string, unknown>;
}

/** A structured section of a Wikipedia page */
export interface StructuredSection {
  /** Section title */
  title: string;
  /** Section level (1 for main title, 2 for ==, 3 for ===, etc.) */
  level: number;
  /** Unique identifier for the section */
  id: string;
  /** Content blocks in this section */
  blocks: ContentBlock[];
  /** Subsections of this section */
  subsections: StructuredSection[];
}

/** Structured representation of a Wikipedia page */
export interface WikipediaStructuredContent {
  title: string;
  pageid?: number;
  /** The introduction/lead sections before the first heading */
  intro: ContentBlock[];
  /** All sections of the page */
  sections: StructuredSection[];
  /** Citations/references found on the page */
  citations: ContentBlock[];
}

/** Parameters for parsing */
export interface ParseParams {
  /** Title of page to parse */
  title?: string;
  /** Page content to parse */
  text?: string;
  /** Revision ID to parse */
  revid?: number;
  /** Summary to parse */
  summary?: string;
  /** Page ID to parse */
  pageid?: number;
  /** Only return content of this section */
  section?: number | 'new';
  /** Section title (when section=new) */
  sectiontitle?: string;
  /** Properties to return */
  prop?: Array<
    | 'text'
    | 'langlinks'
    | 'categories'
    | 'categorieshtml'
    | 'links'
    | 'templates'
    | 'images'
    | 'externallinks'
    | 'sections'
    | 'revid'
    | 'displaytitle'
    | 'subtitle'
    | 'headhtml'
    | 'modules'
    | 'jsconfigvars'
    | 'encodedjsconfigvars'
    | 'indicators'
    | 'iwlinks'
    | 'wikitext'
    | 'properties'
    | 'limitreportdata'
    | 'limitreporthtml'
    | 'parsetree'
    | 'parsewarnings'
    | 'parsewarningshtml'
    | 'headitems'
  >;
  /** Wrap output in a div with this class */
  wrapoutputclass?: string;
  /** Parse in preview mode */
  preview?: boolean;
  /** Parse in section preview mode */
  sectionpreview?: boolean;
  /** Disable table of contents */
  disabletoc?: boolean;
  /** Disable limit report */
  disablelimitreport?: boolean;
  /** Disable edit section links */
  disableeditsection?: boolean;
  /** Disable style deduplication */
  disablestylededuplication?: boolean;
  /** Show limited TOC HTML */
  showstylelessbody?: boolean;
  /** Content model of text */
  contentmodel?: string;
  /** Content format of text */
  contentformat?: string;
  /** Old revision ID for diff */
  oldid?: number;
}

/** Text extract result */
export interface ExtractResult {
  pageid: number;
  ns: Namespace;
  title: string;
  extract?: string;
  fullurl?: string;
}

/** Parameters for extracts */
export interface ExtractsParams {
  /** Max characters to return */
  exchars?: number;
  /** Max sentences to return */
  exsentences?: number;
  /** Return extracts before this limit */
  exlimit?: number;
  /** Only return intro */
  exintro?: boolean;
  /** Return plain text */
  explaintext?: boolean;
  /** Section format */
  exsectionformat?: 'plain' | 'wiki' | 'raw';
  /** Continuation token */
  excontinue?: number;
}

/** Page HTML extract */
export interface PageExtract extends PageIdentifier {
  extract?: string;
  thumbnail?: {
    source: string;
    width: number;
    height: number;
  };
  pageimage?: string;
  description?: string;
  descriptionsource?: string;
}
