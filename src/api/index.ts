/**
 * API function exports
 */

export * from './pages';
export * from './revisions';
export * from './categories';
export * from './links';
export * from './images';
export * from './search';
export * from './parse';
export * from './templates';
export * from './users';
export * from './recentchanges';
export {
  getSiteInfo,
  getGeneralInfo,
  getSiteStatistics,
  getNamespaces,
  getNamespaceById,
  getNamespaceByName,
  getInterwikiMap,
  getSupportedLanguages,
  getExtensions,
  getAllowedFileExtensions,
  getMagicWords,
  getSkins,
  getSupportedProtocols,
  getExtensionTags,
  getFunctionHooks,
  getProtectionRestrictions,
  getRightsInfo,
  getReplicationLag,
  isExtensionInstalled,
  getArticleCount,
  getTotalEditCount,
  getTotalUserCount,
  getActiveUserCount,
} from './siteinfo';
