/**
 * Site information API functions
 */

import type { WikipediaClientConfig } from '../utils/request';
import { makeRequest } from '../utils/request';
import type {
  ApiResponse,
  SiteInfo,
  SiteInfoParams,
  SiteGeneralInfo,
  SiteStatistics,
  NamespaceInfo,
  UserGroup,
  ExtensionInfo,
  InterwikiMap,
  LanguageInfo,
  MagicWord,
} from '../types';

/** Query response with siteinfo */
interface SiteInfoQueryResponse {
  general?: SiteGeneralInfo;
  namespaces?: Record<string, NamespaceInfo>;
  namespacealiases?: Array<{ id: number; alias: string }>;
  specialpagealiases?: Array<{ realname: string; aliases: string[] }>;
  magicwords?: MagicWord[];
  interwikimap?: InterwikiMap[];
  dbrepllag?: Array<{ host: string; lag: number }>;
  statistics?: SiteStatistics;
  usergroups?: UserGroup[];
  libraries?: Array<{ name: string; version: string }>;
  extensions?: ExtensionInfo[];
  fileextensions?: Array<{ ext: string }>;
  rightsinfo?: { url: string; text: string };
  restrictions?: {
    types: string[];
    levels: string[];
    cascadinglevels: string[];
    semiprotectedlevels: string[];
  };
  languages?: LanguageInfo[];
  languagevariants?: Record<string, { fallbacks: string[] }>;
  skins?: Array<{ code: string; default?: boolean; name: string; unusable?: boolean }>;
  extensiontags?: string[];
  functionhooks?: string[];
  showhooks?: Record<string, string[]>;
  protocols?: string[];
  defaultoptions?: Record<string, string | number | boolean>;
}

/** Get site information */
export async function getSiteInfo(
  config: WikipediaClientConfig,
  params: SiteInfoParams = {},
): Promise<SiteInfo> {
  const prop =
    params.prop?.join('|') ||
    'general|namespaces|namespacealiases|statistics|interwikimap|languages';

  const response = await makeRequest<ApiResponse<SiteInfoQueryResponse>>(config, {
    action: 'query',
    meta: 'siteinfo',
    siprop: prop,
    sifilteriw: params.filteriw,
    sishowalldb: params.showalldb,
    sinumberingroup: params.numberingroup,
    siinlanguagecode: params.inlanguagecode,
  });

  return response.query as SiteInfo;
}

/** Get general site information */
export async function getGeneralInfo(
  config: WikipediaClientConfig,
): Promise<SiteGeneralInfo> {
  const info = await getSiteInfo(config, { prop: ['general'] });
  return info.general!;
}

/** Get site statistics */
export async function getSiteStatistics(
  config: WikipediaClientConfig,
): Promise<SiteStatistics> {
  const info = await getSiteInfo(config, { prop: ['statistics'] });
  return info.statistics!;
}

/** Get namespace information */
export async function getNamespaces(
  config: WikipediaClientConfig,
): Promise<Record<string, NamespaceInfo>> {
  const info = await getSiteInfo(config, { prop: ['namespaces'] });
  return info.namespaces || {};
}

/** Get namespace by ID */
export async function getNamespaceById(
  config: WikipediaClientConfig,
  id: number,
): Promise<NamespaceInfo | null> {
  const namespaces = await getNamespaces(config);
  return namespaces[String(id)] || null;
}

/** Get namespace by name */
export async function getNamespaceByName(
  config: WikipediaClientConfig,
  name: string,
): Promise<NamespaceInfo | null> {
  const namespaces = await getNamespaces(config);
  const normalizedName = name.toLowerCase();

  for (const ns of Object.values(namespaces)) {
    if (
      ns.name.toLowerCase() === normalizedName ||
      ns.canonical?.toLowerCase() === normalizedName
    ) {
      return ns;
    }
  }

  return null;
}

/** Get interwiki map */
export async function getInterwikiMap(
  config: WikipediaClientConfig,
  filter?: 'local' | '!local',
): Promise<InterwikiMap[]> {
  const info = await getSiteInfo(config, {
    prop: ['interwikimap'],
    filteriw: filter,
  });
  return info.interwikimap || [];
}

/** Get supported languages */
export async function getSupportedLanguages(
  config: WikipediaClientConfig,
): Promise<LanguageInfo[]> {
  const info = await getSiteInfo(config, { prop: ['languages'] });
  return info.languages || [];
}

/** Get user groups */
export async function getUserGroups(
  config: WikipediaClientConfig,
): Promise<UserGroup[]> {
  const info = await getSiteInfo(config, { prop: ['usergroups'] });
  return info.usergroups || [];
}

/** Get installed extensions */
export async function getExtensions(
  config: WikipediaClientConfig,
): Promise<ExtensionInfo[]> {
  const info = await getSiteInfo(config, { prop: ['extensions'] });
  return info.extensions || [];
}

/** Get allowed file extensions */
export async function getAllowedFileExtensions(
  config: WikipediaClientConfig,
): Promise<string[]> {
  const info = await getSiteInfo(config, { prop: ['fileextensions'] });
  return (info.fileextensions || []).map((f) => f.ext);
}

/** Get magic words */
export async function getMagicWords(
  config: WikipediaClientConfig,
): Promise<MagicWord[]> {
  const info = await getSiteInfo(config, { prop: ['magicwords'] });
  return info.magicwords || [];
}

/** Get available skins */
export async function getSkins(
  config: WikipediaClientConfig,
): Promise<Array<{ code: string; name: string; default?: boolean }>> {
  const info = await getSiteInfo(config, { prop: ['skins'] });
  return info.skins || [];
}

/** Get supported protocols */
export async function getSupportedProtocols(
  config: WikipediaClientConfig,
): Promise<string[]> {
  const info = await getSiteInfo(config, { prop: ['protocols'] });
  return info.protocols || [];
}

/** Get extension tags (like <ref>, <gallery>, etc.) */
export async function getExtensionTags(
  config: WikipediaClientConfig,
): Promise<string[]> {
  const info = await getSiteInfo(config, { prop: ['extensiontags'] });
  return info.extensiontags || [];
}

/** Get parser function hooks */
export async function getFunctionHooks(
  config: WikipediaClientConfig,
): Promise<string[]> {
  const info = await getSiteInfo(config, { prop: ['functionhooks'] });
  return info.functionhooks || [];
}

/** Get protection restrictions info */
export async function getProtectionRestrictions(
  config: WikipediaClientConfig,
): Promise<{
  types: string[];
  levels: string[];
  cascadinglevels: string[];
  semiprotectedlevels: string[];
}> {
  const info = await getSiteInfo(config, { prop: ['restrictions'] });
  return (
    info.restrictions || {
      types: [],
      levels: [],
      cascadinglevels: [],
      semiprotectedlevels: [],
    }
  );
}

/** Get rights info (license) */
export async function getRightsInfo(
  config: WikipediaClientConfig,
): Promise<{ url: string; text: string } | null> {
  const info = await getSiteInfo(config, { prop: ['rightsinfo'] });
  return info.rightsinfo || null;
}

/** Get database replication lag */
export async function getReplicationLag(
  config: WikipediaClientConfig,
): Promise<Array<{ host: string; lag: number }>> {
  const info = await getSiteInfo(config, { prop: ['dbrepllag'] });
  return info.dbrepllag || [];
}

/** Check if an extension is installed */
export async function isExtensionInstalled(
  config: WikipediaClientConfig,
  extensionName: string,
): Promise<boolean> {
  const extensions = await getExtensions(config);
  const normalizedName = extensionName.toLowerCase();

  return extensions.some(
    (ext) => ext.name.toLowerCase() === normalizedName,
  );
}

/** Get wiki article count */
export async function getArticleCount(
  config: WikipediaClientConfig,
): Promise<number> {
  const stats = await getSiteStatistics(config);
  return stats.articles;
}

/** Get wiki edit count */
export async function getTotalEditCount(
  config: WikipediaClientConfig,
): Promise<number> {
  const stats = await getSiteStatistics(config);
  return stats.edits;
}

/** Get wiki user count */
export async function getTotalUserCount(
  config: WikipediaClientConfig,
): Promise<number> {
  const stats = await getSiteStatistics(config);
  return stats.users;
}

/** Get active user count */
export async function getActiveUserCount(
  config: WikipediaClientConfig,
): Promise<number> {
  const stats = await getSiteStatistics(config);
  return stats.activeusers;
}
