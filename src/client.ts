/**
 * Wikipedia API Client - Main entry point
 */

import type { WikipediaClientConfig } from './utils';
import { buildApiUrl } from './utils';

// Import all API modules
import * as pages from './api/pages';
import * as revisions from './api/revisions';
import * as categories from './api/categories';
import * as links from './api/links';
import * as images from './api/images';
import * as search from './api/search';
import * as parse from './api/parse';
import * as templates from './api/templates';
import * as users from './api/users';
import * as recentchanges from './api/recentchanges';
import * as siteinfo from './api/siteinfo';

/**
 * Wikipedia API Client
 *
 * A comprehensive wrapper for the Wikipedia/MediaWiki API.
 *
 * @example
 * ```typescript
 * const wiki = new WikipediaClient({
 *   userAgent: 'MyApp/1.0 (https://example.com; contact@example.com)',
 * });
 *
 * // Get page info
 * const page = await wiki.getPage('Albert Einstein');
 *
 * // Search
 * const results = await wiki.search('quantum physics');
 *
 * // Get categories
 * const categories = await wiki.getPageCategories('Albert Einstein');
 * ```
 */
export class WikipediaClient {
  private config: WikipediaClientConfig;

  constructor(config: Omit<WikipediaClientConfig, 'apiUrl'> & { language?: string }) {
    this.config = {
      ...config,
      apiUrl: buildApiUrl(config.language || 'en'),
    };
  }

  /** Change the language/wiki */
  setLanguage(language: string): void {
    this.config.language = language;
    this.config.apiUrl = buildApiUrl(language);
  }

  /** Get current configuration */
  getConfig(): WikipediaClientConfig {
    return { ...this.config };
  }

  // ===== Page Functions =====

  getPage = (title: string, options?: Parameters<typeof pages.getPage>[2]) =>
    pages.getPage(this.config, title, options);

  getPageInfo = (titles: string | string[]) =>
    pages.getPageInfo(this.config, titles);

  getPageInfoByIds = (pageIds: number | number[]) =>
    pages.getPageInfoByIds(this.config, pageIds);

  pagesExist = (titles: string[]) =>
    pages.pagesExist(this.config, titles);

  getPageSummaries = (titles: string[]) =>
    pages.getPageSummaries(this.config, titles);

  listAllPages = (params?: Parameters<typeof pages.listAllPages>[1]) =>
    pages.listAllPages(this.config, params);

  getAllPages = (params?: Parameters<typeof pages.getAllPages>[1], maxPages?: number) =>
    pages.getAllPages(this.config, params, maxPages);

  getRandomPages = (params?: Parameters<typeof pages.getRandomPages>[1]) =>
    pages.getRandomPages(this.config, params);

  listProtectedTitles = (params?: Parameters<typeof pages.listProtectedTitles>[1]) =>
    pages.listProtectedTitles(this.config, params);

  queryPage = (
    page: Parameters<typeof pages.queryPage>[1],
    params?: Parameters<typeof pages.queryPage>[2],
  ) => pages.queryPage(this.config, page, params);

  // ===== Revision Functions =====

  getRevisions = (title: string, params?: Parameters<typeof revisions.getRevisions>[2]) =>
    revisions.getRevisions(this.config, title, params);

  getRevisionsByPageId = (
    pageId: number,
    params?: Parameters<typeof revisions.getRevisionsByPageId>[2],
  ) => revisions.getRevisionsByPageId(this.config, pageId, params);

  getRevisionById = (revId: number, includeContent?: boolean) =>
    revisions.getRevisionById(this.config, revId, includeContent);

  getRevisionsByIds = (revIds: number[], includeContent?: boolean) =>
    revisions.getRevisionsByIds(this.config, revIds, includeContent);

  listRevisions = (title: string, params?: Parameters<typeof revisions.listRevisions>[2]) =>
    revisions.listRevisions(this.config, title, params);

  getAllRevisions = (
    title: string,
    params?: Parameters<typeof revisions.getAllRevisions>[2],
    maxRevisions?: number,
  ) => revisions.getAllRevisions(this.config, title, params, maxRevisions);

  compareRevisions = (fromRev: number, toRev: number) =>
    revisions.compareRevisions(this.config, fromRev, toRev);

  compareToParent = (revId: number) =>
    revisions.compareToParent(this.config, revId);

  getContributors = (title: string, limit?: number) =>
    revisions.getContributors(this.config, title, limit);

  listAllRevisions = (params?: Parameters<typeof revisions.listAllRevisions>[1]) =>
    revisions.listAllRevisions(this.config, params);

  // ===== Category Functions =====

  getPageCategories = (
    title: string,
    params?: Parameters<typeof categories.getPageCategories>[2],
  ) => categories.getPageCategories(this.config, title, params);

  getCategoryInfo = (categoryTitle: string) =>
    categories.getCategoryInfo(this.config, categoryTitle);

  getCategoryInfoBatch = (categoryTitles: string[]) =>
    categories.getCategoryInfoBatch(this.config, categoryTitles);

  listCategoryMembers = (
    categoryTitle: string,
    params?: Parameters<typeof categories.listCategoryMembers>[2],
  ) => categories.listCategoryMembers(this.config, categoryTitle, params);

  getCategoryMembers = (
    categoryTitle: string,
    params?: Parameters<typeof categories.getCategoryMembers>[2],
    maxMembers?: number,
  ) => categories.getCategoryMembers(this.config, categoryTitle, params, maxMembers);

  getSubcategories = (categoryTitle: string, maxSubcats?: number) =>
    categories.getSubcategories(this.config, categoryTitle, maxSubcats);

  getCategoryPages = (categoryTitle: string, maxPages?: number) =>
    categories.getCategoryPages(this.config, categoryTitle, maxPages);

  getCategoryFiles = (categoryTitle: string, maxFiles?: number) =>
    categories.getCategoryFiles(this.config, categoryTitle, maxFiles);

  listAllCategories = (params?: Parameters<typeof categories.listAllCategories>[1]) =>
    categories.listAllCategories(this.config, params);

  getAllCategories = (
    params?: Parameters<typeof categories.getAllCategories>[1],
    maxCategories?: number,
  ) => categories.getAllCategories(this.config, params, maxCategories);

  getCategoryTree = (
    categoryTitle: string,
    options?: Parameters<typeof categories.getCategoryTree>[2],
  ) => categories.getCategoryTree(this.config, categoryTitle, options);

  // ===== Link Functions =====

  getPageLinks = (title: string, params?: Parameters<typeof links.getPageLinks>[2]) =>
    links.getPageLinks(this.config, title, params);

  listPageLinks = (title: string, params?: Parameters<typeof links.listPageLinks>[2]) =>
    links.listPageLinks(this.config, title, params);

  getExternalLinks = (title: string, params?: Parameters<typeof links.getExternalLinks>[2]) =>
    links.getExternalLinks(this.config, title, params);

  getInterwikiLinks = (title: string, params?: Parameters<typeof links.getInterwikiLinks>[2]) =>
    links.getInterwikiLinks(this.config, title, params);

  getLanguageLinks = (title: string, params?: Parameters<typeof links.getLanguageLinks>[2]) =>
    links.getLanguageLinks(this.config, title, params);

  getLinksHere = (title: string, params?: Parameters<typeof links.getLinksHere>[2]) =>
    links.getLinksHere(this.config, title, params);

  listLinksHere = (title: string, params?: Parameters<typeof links.listLinksHere>[2]) =>
    links.listLinksHere(this.config, title, params);

  getRedirects = (title: string, params?: Parameters<typeof links.getRedirects>[2]) =>
    links.getRedirects(this.config, title, params);

  listBacklinks = (title: string, params?: Parameters<typeof links.listBacklinks>[2]) =>
    links.listBacklinks(this.config, title, params);

  getBacklinks = (
    title: string,
    params?: Parameters<typeof links.getBacklinks>[2],
    maxBacklinks?: number,
  ) => links.getBacklinks(this.config, title, params, maxBacklinks);

  listAllLinks = (params?: Parameters<typeof links.listAllLinks>[1]) =>
    links.listAllLinks(this.config, params);

  listExternalUrlUsage = (
    url: string,
    params?: Parameters<typeof links.listExternalUrlUsage>[2],
  ) => links.listExternalUrlUsage(this.config, url, params);

  getExternalUrlUsage = (
    url: string,
    params?: Parameters<typeof links.getExternalUrlUsage>[2],
    maxPages?: number,
  ) => links.getExternalUrlUsage(this.config, url, params, maxPages);

  // ===== Image Functions =====

  getPageImages = (title: string, params?: Parameters<typeof images.getPageImages>[2]) =>
    images.getPageImages(this.config, title, params);

  listPageImages = (title: string, params?: Parameters<typeof images.listPageImages>[2]) =>
    images.listPageImages(this.config, title, params);

  getImageInfo = (filename: string, params?: Parameters<typeof images.getImageInfo>[2]) =>
    images.getImageInfo(this.config, filename, params);

  getImageInfoBatch = (
    filenames: string[],
    params?: Parameters<typeof images.getImageInfoBatch>[2],
  ) => images.getImageInfoBatch(this.config, filenames, params);

  getThumbnailUrl = (filename: string, width: number, height?: number) =>
    images.getThumbnailUrl(this.config, filename, width, height);

  getFileUsage = (filename: string, params?: Parameters<typeof images.getFileUsage>[2]) =>
    images.getFileUsage(this.config, filename, params);

  listFileUsage = (filename: string, params?: Parameters<typeof images.listFileUsage>[2]) =>
    images.listFileUsage(this.config, filename, params);

  getDuplicateFiles = (filename: string) =>
    images.getDuplicateFiles(this.config, filename);

  listAllImages = (params?: Parameters<typeof images.listAllImages>[1]) =>
    images.listAllImages(this.config, params);

  getAllImages = (
    params?: Parameters<typeof images.getAllImages>[1],
    maxImages?: number,
  ) => images.getAllImages(this.config, params, maxImages);

  listImageUsage = (filename: string, params?: Parameters<typeof images.listImageUsage>[2]) =>
    images.listImageUsage(this.config, filename, params);

  getImageUsage = (
    filename: string,
    params?: Parameters<typeof images.getImageUsage>[2],
    maxPages?: number,
  ) => images.getImageUsage(this.config, filename, params, maxPages);

  // ===== Search Functions =====

  search = (query: string, params?: Parameters<typeof search.search>[2]) =>
    search.search(this.config, query, params);

  listSearchResults = (query: string, params?: Parameters<typeof search.listSearchResults>[2]) =>
    search.listSearchResults(this.config, query, params);

  getAllSearchResults = (
    query: string,
    params?: Parameters<typeof search.getAllSearchResults>[2],
    maxResults?: number,
  ) => search.getAllSearchResults(this.config, query, params, maxResults);

  getSearchResultCount = (
    query: string,
    namespace?: Parameters<typeof search.getSearchResultCount>[2],
  ) => search.getSearchResultCount(this.config, query, namespace);

  openSearch = (query: string, params?: Parameters<typeof search.openSearch>[2]) =>
    search.openSearch(this.config, query, params);

  getSuggestions = (query: string, limit?: number) =>
    search.getSuggestions(this.config, query, limit);

  prefixSearch = (query: string, params?: Parameters<typeof search.prefixSearch>[2]) =>
    search.prefixSearch(this.config, query, params);

  geoSearch = (params: Parameters<typeof search.geoSearch>[1]) =>
    search.geoSearch(this.config, params);

  searchNearLocation = (lat: number, lon: number, radiusMeters?: number, limit?: number) =>
    search.searchNearLocation(this.config, lat, lon, radiusMeters, limit);

  searchNearPage = (pageTitle: string, radiusMeters?: number, limit?: number) =>
    search.searchNearPage(this.config, pageTitle, radiusMeters, limit);

  fullTextSearch = (query: string, options?: Parameters<typeof search.fullTextSearch>[2]) =>
    search.fullTextSearch(this.config, query, options);

  // ===== Parse Functions =====

  parsePage = (title: string, params?: Parameters<typeof parse.parsePage>[2]) =>
    parse.parsePage(this.config, title, params);

  parseRevision = (revId: number, params?: Parameters<typeof parse.parseRevision>[2]) =>
    parse.parseRevision(this.config, revId, params);

  parseWikitext = (wikitext: string, params?: Parameters<typeof parse.parseWikitext>[2]) =>
    parse.parseWikitext(this.config, wikitext, params);

  getPageHtml = (title: string) =>
    parse.getPageHtml(this.config, title);

  getTableOfContents = (title: string) =>
    parse.getTableOfContents(this.config, title);

  getSectionHtml = (title: string, sectionIndex: number) =>
    parse.getSectionHtml(this.config, title, sectionIndex);

  getWikitext = (title: string) =>
    parse.getWikitext(this.config, title);

  getSectionWikitext = (title: string, sectionIndex: number) =>
    parse.getSectionWikitext(this.config, title, sectionIndex);

  /**
   * Fetches and returns a structured representation of a Wikipedia page.
   * This includes headings, paragraphs, and other content blocks.
   */
  getStructuredContent = (title: string) =>
    parse.getStructuredContent(this.config, title);

  getExtracts = (titles: string | string[], params?: Parameters<typeof parse.getExtracts>[2]) =>
    parse.getExtracts(this.config, titles, params);

  getIntroduction = (title: string, asPlainText?: boolean) =>
    parse.getIntroduction(this.config, title, asPlainText);

  getPageSummary = (title: string) =>
    parse.getPageSummary(this.config, title);

  wikitextToHtml = (wikitext: string, contextTitle?: string) =>
    parse.wikitextToHtml(this.config, wikitext, contextTitle);

  expandTemplates = (wikitext: string, title?: string) =>
    parse.expandTemplates(this.config, wikitext, title);

  getParseTree = (title: string) =>
    parse.getParseTree(this.config, title);

  getLimitReport = (title: string) =>
    parse.getLimitReport(this.config, title);

  // ===== Template Functions =====

  getPageTemplates = (title: string, params?: Parameters<typeof templates.getPageTemplates>[2]) =>
    templates.getPageTemplates(this.config, title, params);

  listPageTemplates = (
    title: string,
    params?: Parameters<typeof templates.listPageTemplates>[2],
  ) => templates.listPageTemplates(this.config, title, params);

  getTranscludedin = (title: string, params?: Parameters<typeof templates.getTranscludedin>[2]) =>
    templates.getTranscludedin(this.config, title, params);

  listTranscludedin = (
    title: string,
    params?: Parameters<typeof templates.listTranscludedin>[2],
  ) => templates.listTranscludedin(this.config, title, params);

  listEmbeddedin = (title: string, params?: Parameters<typeof templates.listEmbeddedin>[2]) =>
    templates.listEmbeddedin(this.config, title, params);

  getEmbeddedin = (
    title: string,
    params?: Parameters<typeof templates.getEmbeddedin>[2],
    maxPages?: number,
  ) => templates.getEmbeddedin(this.config, title, params, maxPages);

  listAllTransclusions = (params?: Parameters<typeof templates.listAllTransclusions>[1]) =>
    templates.listAllTransclusions(this.config, params);

  getTemplateUsage = (
    templateName: string,
    params?: Parameters<typeof templates.getTemplateUsage>[2],
    maxPages?: number,
  ) => templates.getTemplateUsage(this.config, templateName, params, maxPages);

  countTemplateUsage = (templateName: string, namespace?: Parameters<typeof templates.countTemplateUsage>[2]) =>
    templates.countTemplateUsage(this.config, templateName, namespace);

  pageUsesTemplate = (pageTitle: string, templateName: string) =>
    templates.pageUsesTemplate(this.config, pageTitle, templateName);

  getTemplatesInCategory = (categoryTitle: string, maxPages?: number) =>
    templates.getTemplatesInCategory(this.config, categoryTitle, maxPages);

  // ===== User Functions =====

  getUsers = (usernames: string | string[], params?: Parameters<typeof users.getUsers>[2]) =>
    users.getUsers(this.config, usernames, params);

  getUser = (username: string) =>
    users.getUser(this.config, username);

  getUserContributions = (
    user: string,
    params?: Parameters<typeof users.getUserContributions>[2],
  ) => users.getUserContributions(this.config, user, params);

  listUserContributions = (
    user: string,
    params?: Parameters<typeof users.listUserContributions>[2],
  ) => users.listUserContributions(this.config, user, params);

  getAllUserContributions = (
    user: string,
    params?: Parameters<typeof users.getAllUserContributions>[2],
    maxContribs?: number,
  ) => users.getAllUserContributions(this.config, user, params, maxContribs);

  getUserEditCount = (username: string) =>
    users.getUserEditCount(this.config, username);

  listAllUsers = (params?: Parameters<typeof users.listAllUsers>[1]) =>
    users.listAllUsers(this.config, params);

  getAllUsers = (params?: Parameters<typeof users.getAllUsers>[1], maxUsers?: number) =>
    users.getAllUsers(this.config, params, maxUsers);

  listBlocks = (params?: Parameters<typeof users.listBlocks>[1]) =>
    users.listBlocks(this.config, params);

  getBlocks = (params?: Parameters<typeof users.getBlocks>[1], maxBlocks?: number) =>
    users.getBlocks(this.config, params, maxBlocks);

  isUserBlocked = (username: string) =>
    users.isUserBlocked(this.config, username);

  getUserGroups = (username: string) =>
    users.getUserGroups(this.config, username);

  isUserInGroup = (username: string, group: string) =>
    users.isUserInGroup(this.config, username, group);

  getRecentUserEdits = (username: string, limit?: number) =>
    users.getRecentUserEdits(this.config, username, limit);

  getUserFirstEdit = (username: string) =>
    users.getUserFirstEdit(this.config, username);

  getPageEditors = (title: string, maxEditors?: number) =>
    users.getPageEditors(this.config, title, maxEditors);

  // ===== Recent Changes Functions =====

  getRecentChanges = (params?: Parameters<typeof recentchanges.getRecentChanges>[1]) =>
    recentchanges.getRecentChanges(this.config, params);

  listRecentChanges = (params?: Parameters<typeof recentchanges.listRecentChanges>[1]) =>
    recentchanges.listRecentChanges(this.config, params);

  getAllRecentChanges = (
    params?: Parameters<typeof recentchanges.getAllRecentChanges>[1],
    maxChanges?: number,
  ) => recentchanges.getAllRecentChanges(this.config, params, maxChanges);

  getLogEvents = (params?: Parameters<typeof recentchanges.getLogEvents>[1]) =>
    recentchanges.getLogEvents(this.config, params);

  listLogEvents = (params?: Parameters<typeof recentchanges.listLogEvents>[1]) =>
    recentchanges.listLogEvents(this.config, params);

  getAllLogEvents = (
    params?: Parameters<typeof recentchanges.getAllLogEvents>[1],
    maxEvents?: number,
  ) => recentchanges.getAllLogEvents(this.config, params, maxEvents);

  getRecentArticleEdits = (limit?: number) =>
    recentchanges.getRecentArticleEdits(this.config, limit);

  getRecentNewPages = (namespace?: Parameters<typeof recentchanges.getRecentNewPages>[1], limit?: number) =>
    recentchanges.getRecentNewPages(this.config, namespace, limit);

  getRecentDeletions = (limit?: number) =>
    recentchanges.getRecentDeletions(this.config, limit);

  getRecentMoves = (limit?: number) =>
    recentchanges.getRecentMoves(this.config, limit);

  getRecentBlocks = (limit?: number) =>
    recentchanges.getRecentBlocks(this.config, limit);

  getRecentProtections = (limit?: number) =>
    recentchanges.getRecentProtections(this.config, limit);

  getRecentUploads = (limit?: number) =>
    recentchanges.getRecentUploads(this.config, limit);

  getRecentRegistrations = (limit?: number) =>
    recentchanges.getRecentRegistrations(this.config, limit);

  getPageRecentChanges = (title: string, limit?: number) =>
    recentchanges.getPageRecentChanges(this.config, title, limit);

  getRecentBotEdits = (limit?: number) =>
    recentchanges.getRecentBotEdits(this.config, limit);

  getPatrolLog = (limit?: number) =>
    recentchanges.getPatrolLog(this.config, limit);

  watchRecentChanges = (params?: Parameters<typeof recentchanges.watchRecentChanges>[1]) =>
    recentchanges.watchRecentChanges(this.config, params);

  // ===== Site Info Functions =====

  getSiteInfo = (params?: Parameters<typeof siteinfo.getSiteInfo>[1]) =>
    siteinfo.getSiteInfo(this.config, params);

  getGeneralInfo = () =>
    siteinfo.getGeneralInfo(this.config);

  getSiteStatistics = () =>
    siteinfo.getSiteStatistics(this.config);

  getNamespaces = () =>
    siteinfo.getNamespaces(this.config);

  getNamespaceById = (id: number) =>
    siteinfo.getNamespaceById(this.config, id);

  getNamespaceByName = (name: string) =>
    siteinfo.getNamespaceByName(this.config, name);

  getInterwikiMap = (filter?: Parameters<typeof siteinfo.getInterwikiMap>[1]) =>
    siteinfo.getInterwikiMap(this.config, filter);

  getSupportedLanguages = () =>
    siteinfo.getSupportedLanguages(this.config);

  getSiteUserGroups = () =>
    siteinfo.getUserGroups(this.config);

  getExtensions = () =>
    siteinfo.getExtensions(this.config);

  getAllowedFileExtensions = () =>
    siteinfo.getAllowedFileExtensions(this.config);

  getMagicWords = () =>
    siteinfo.getMagicWords(this.config);

  getSkins = () =>
    siteinfo.getSkins(this.config);

  getSupportedProtocols = () =>
    siteinfo.getSupportedProtocols(this.config);

  getExtensionTags = () =>
    siteinfo.getExtensionTags(this.config);

  getFunctionHooks = () =>
    siteinfo.getFunctionHooks(this.config);

  getProtectionRestrictions = () =>
    siteinfo.getProtectionRestrictions(this.config);

  getRightsInfo = () =>
    siteinfo.getRightsInfo(this.config);

  getReplicationLag = () =>
    siteinfo.getReplicationLag(this.config);

  isExtensionInstalled = (extensionName: string) =>
    siteinfo.isExtensionInstalled(this.config, extensionName);

  getArticleCount = () =>
    siteinfo.getArticleCount(this.config);

  getTotalEditCount = () =>
    siteinfo.getTotalEditCount(this.config);

  getTotalUserCount = () =>
    siteinfo.getTotalUserCount(this.config);

  getActiveUserCount = () =>
    siteinfo.getActiveUserCount(this.config);
}

/** Create a Wikipedia client for a specific language */
export function createWikipediaClient(
  userAgent: string,
  language: string = 'en',
): WikipediaClient {
  return new WikipediaClient({ userAgent, language });
}

/** Shorthand for creating an English Wikipedia client */
export function wikipedia(userAgent: string): WikipediaClient {
  return createWikipediaClient(userAgent, 'en');
}
