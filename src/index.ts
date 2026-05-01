/**
 * Wikipedia API - Comprehensive TypeScript wrapper for the Wikipedia/MediaWiki API
 *
 * @example
 * ```typescript
 * import { WikipediaClient, wikipedia } from 'wikipedia-api';
 *
 * // Create a client (user-agent is required by Wikipedia API policy)
 * const wiki = new WikipediaClient({
 *   userAgent: 'MyApp/1.0 (https://example.com; contact@example.com)',
 *   language: 'en',
 * });
 *
 * // Or use the shorthand
 * const wiki = wikipedia('MyApp/1.0 (contact@example.com)');
 *
 * // Get page information
 * const page = await wiki.getPage('Albert Einstein', {
 *   revisions: true,
 *   categories: true,
 *   images: true,
 * });
 *
 * // Search for articles
 * const { results, totalHits } = await wiki.fullTextSearch('quantum physics');
 *
 * // Get page extract (summary)
 * const intro = await wiki.getIntroduction('Quantum mechanics');
 *
 * // Browse categories
 * const pages = await wiki.getCategoryPages('Category:Physics');
 *
 * // Get recent changes
 * const changes = await wiki.getRecentChanges({ limit: 50 });
 *
 * // Use async iterators for large result sets
 * for await (const member of wiki.listCategoryMembers('Category:Scientists')) {
 *   console.log(member.title);
 * }
 * ```
 *
 * @packageDocumentation
 */

// Main client
export { WikipediaClient, createWikipediaClient, wikipedia } from './client';

// All types
export * from './types';

// Utilities
export {
  WikipediaApiError,
  WikipediaNetworkError,
  type WikipediaClientConfig,
  type PaginatedResult,
} from './utils/request';

// Individual API modules for advanced usage
export * as pages from './api/pages';
export * as revisions from './api/revisions';
export * as categories from './api/categories';
export * as links from './api/links';
export * as images from './api/images';
export * as search from './api/search';
export * as parse from './api/parse';
export * as templates from './api/templates';
export * as users from './api/users';
export * as recentchanges from './api/recentchanges';
export * as siteinfo from './api/siteinfo';
