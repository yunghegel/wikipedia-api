# @local/wikipedia-api

A comprehensive TypeScript wrapper for the Wikipedia/MediaWiki API.

## Installation

```ts
import { wikipedia, createWikipediaClient } from '@local/wikipedia-api';

// English Wikipedia
const wiki = wikipedia('MyApp/1.0 (contact@example.com)');

// Any language
const deWiki = createWikipediaClient('MyApp/1.0', 'de');
```

A user-agent string is required per Wikipedia's API policy.

## Modules

### Pages
`getPage`, `getPageInfo`, `pagesExist`, `getPageSummaries`, `getRandomPages`, `listAllPages`, `queryPage`, `listProtectedTitles`

### Revisions
`getRevisions`, `getRevisionById`, `compareRevisions`, `compareToParent`, `getContributors`, `listAllRevisions`

### Categories
`getPageCategories`, `getCategoryInfo`, `getCategoryMembers`, `getSubcategories`, `getCategoryTree`, `listAllCategories`

### Links
`getPageLinks`, `getExternalLinks`, `getLanguageLinks`, `getBacklinks`, `getLinksHere`, `getRedirects`, `listExternalUrlUsage`

### Images
`getPageImages`, `getImageInfo`, `getThumbnailUrl`, `getFileUsage`, `getDuplicateFiles`, `listAllImages`, `getImageUsage`

### Search
`search`, `openSearch`, `getSuggestions`, `prefixSearch`, `geoSearch`, `searchNearLocation`, `searchNearPage`, `fullTextSearch`

### Parse
`parsePage`, `getStructuredContent`, `getPageHtml`, `getWikitext`, `getExtracts`, `getIntroduction`, `getTableOfContents`, `expandTemplates`

### Templates
`getPageTemplates`, `getTranscludedin`, `getEmbeddedin`, `getTemplateUsage`, `countTemplateUsage`, `pageUsesTemplate`

### Users
`getUser`, `getUserContributions`, `getUserEditCount`, `listBlocks`, `isUserBlocked`, `getUserGroups`, `getPageEditors`

### Recent Changes
`getRecentChanges`, `getLogEvents`, `getRecentNewPages`, `getPageRecentChanges`, `watchRecentChanges`

### Site Info
`getSiteInfo`, `getSiteStatistics`, `getNamespaces`, `getExtensions`, `getSupportedLanguages`, `getArticleCount`

### Diffs
`buildDiff`, `applyDiff`, `invertDiff`, `validateDiff`, `diffStats`

## Pagination

List functions return async generators for streaming; corresponding `getAll*` functions collect everything into an array.

```ts
// Stream
for await (const page of wiki.listAllPages({ namespace: 0 })) { ... }

// Collect (with optional max)
const pages = await wiki.getAllPages({ namespace: 0 }, 500);
```

## Errors

- `WikipediaApiError` — API-level errors (bad params, missing page, etc.)
- `WikipediaNetworkError` — Network/fetch failures (includes retry with backoff)

## Build

```sh
npm run build     # compile to dist/
npm run typecheck # type check only
npm test          # run tests
```
