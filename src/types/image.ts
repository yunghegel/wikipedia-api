/**
 * Types for Wikipedia images and files
 */

import { Namespace } from './core';
import type { WikiTimestamp, PageIdentifier, UserIdentifier } from './core';

/** Basic image/file reference on a page */
export interface PageImage {
  ns: Namespace.File;
  title: string;
}

/** Detailed image/file information */
export interface ImageInfo {
  timestamp: WikiTimestamp;
  user: string;
  userid?: number;
  size: number;
  width: number;
  height: number;
  parsedcomment?: string;
  comment?: string;
  html?: string;
  canonicaltitle?: string;
  url: string;
  descriptionurl: string;
  descriptionshorturl?: string;
  sha1: string;
  mime: string;
  mediatype: ImageMediaType;
  bitdepth?: number;
  commonmetadata?: ImageMetadata[];
  extmetadata?: ExtendedMetadata;
  metadata?: ImageMetadata[];
  thumburl?: string;
  thumbwidth?: number;
  thumbheight?: number;
  thumbmime?: string;
  badfile?: boolean;
}

/** Media types for files */
export type ImageMediaType =
  | 'UNKNOWN'
  | 'BITMAP'
  | 'DRAWING'
  | 'AUDIO'
  | 'VIDEO'
  | 'MULTIMEDIA'
  | 'OFFICE'
  | 'TEXT'
  | 'EXECUTABLE'
  | 'ARCHIVE'
  | '3D';

/** Image metadata entry */
export interface ImageMetadata {
  name: string;
  value: string | number | ImageMetadata[];
}

/** Extended metadata from Commons */
export interface ExtendedMetadata {
  DateTime?: MetadataValue;
  DateTimeOriginal?: MetadataValue;
  ObjectName?: MetadataValue;
  CommonsMetadataExtension?: MetadataValue;
  Categories?: MetadataValue;
  Assessments?: MetadataValue;
  ImageDescription?: MetadataValue;
  Artist?: MetadataValue;
  Credit?: MetadataValue;
  LicenseShortName?: MetadataValue;
  LicenseUrl?: MetadataValue;
  UsageTerms?: MetadataValue;
  AttributionRequired?: MetadataValue;
  Copyrighted?: MetadataValue;
  Restrictions?: MetadataValue;
  License?: MetadataValue;
  GPSLatitude?: MetadataValue;
  GPSLongitude?: MetadataValue;
  GPSMapDatum?: MetadataValue;
  [key: string]: MetadataValue | undefined;
}

/** Metadata value wrapper */
export interface MetadataValue {
  value: string;
  source: string;
  hidden?: string;
}

/** File usage information (pages using a file) */
export interface FileUsage extends PageIdentifier {
  redirect?: boolean;
}

/** Global file usage (across wikis) */
export interface GlobalUsage {
  title: string;
  wiki: string;
  url: string;
}

/** Duplicate file information */
export interface DuplicateFile {
  name: string;
  user: string;
  timestamp: WikiTimestamp;
  shared?: boolean;
}

/** Image with full info attached */
export interface ImageWithInfo extends PageIdentifier {
  imagerepository: string;
  imageinfo?: ImageInfo[];
  badfile?: boolean;
}

/** Parameters for querying images on a page */
export interface ImagesParams {
  /** Maximum to return */
  limit?: number;
  /** Image titles to filter */
  images?: string[];
  /** Direction */
  dir?: 'ascending' | 'descending';
  /** Continuation token */
  continue?: string;
}

/** Parameters for querying image info */
export interface ImageInfoParams {
  /** Properties to return */
  prop?: Array<
    | 'timestamp'
    | 'user'
    | 'userid'
    | 'comment'
    | 'parsedcomment'
    | 'canonicaltitle'
    | 'url'
    | 'size'
    | 'dimensions'
    | 'sha1'
    | 'mime'
    | 'thumbmime'
    | 'mediatype'
    | 'metadata'
    | 'commonmetadata'
    | 'extmetadata'
    | 'archivename'
    | 'bitdepth'
    | 'uploadwarning'
    | 'badfile'
  >;
  /** Maximum file versions to return */
  limit?: number;
  /** Start timestamp */
  start?: WikiTimestamp;
  /** End timestamp */
  end?: WikiTimestamp;
  /** URL width for thumbnail */
  urlwidth?: number;
  /** URL height for thumbnail */
  urlheight?: number;
  /** Metadata version */
  metadataversion?: string;
  /** Extended metadata language */
  extmetadatalanguage?: string;
  /** Extended metadata filter */
  extmetadatamultilang?: boolean;
  /** Extended metadata filter */
  extmetadatafilter?: string[];
  /** URL parameter string */
  urlparam?: string;
  /** Include bad file info */
  badfilecontexttitle?: string;
  /** Continuation token */
  continue?: string;
  /** Local or shared */
  localonly?: boolean;
}

/** Parameters for querying file usage */
export interface FileUsageParams {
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

/** All images list parameters */
export interface AllImagesParams {
  /** Sort order */
  sort?: 'name' | 'timestamp';
  /** Direction */
  dir?: 'ascending' | 'descending' | 'newer' | 'older';
  /** Start from (name or timestamp) */
  from?: string;
  /** End at (name or timestamp) */
  to?: string;
  /** Start timestamp */
  start?: WikiTimestamp;
  /** End timestamp */
  end?: WikiTimestamp;
  /** Prefix filter */
  prefix?: string;
  /** Minimum size in bytes */
  minsize?: number;
  /** Maximum size in bytes */
  maxsize?: number;
  /** SHA1 hash of file */
  sha1?: string;
  /** SHA1 hash (base36) */
  sha1base36?: string;
  /** User filter */
  user?: string;
  /** Filter by user uploads */
  filterbots?: 'all' | 'bots' | 'nobots';
  /** MIME type filter */
  mime?: string;
  /** Maximum to return */
  limit?: number;
  /** Properties to return (same as ImageInfoParams.prop) */
  prop?: ImageInfoParams['prop'];
  /** Continuation token */
  continue?: string;
}
