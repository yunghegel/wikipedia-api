/**
 * Page-related API functions
 */

import type {
  WikipediaClientConfig,
  PaginatedResult,
} from '../utils/request';
import { makeRequest, collectPaginated, paginatedRequest } from '../utils/request';
import type {
    ApiResponse,
    PageResult,
    PageInfo,
    WikipediaPage,
    PageSummary,
    AllPagesParams,
    AllPagesEntry,
    QueryPageType,
    RandomParams,
    RandomPage,
    ProtectedTitlesParams,
    ProtectedTitle,
    QueryPageParams,
    QueryPageResult,
} from '../types';
import { Namespace } from '../types';

/** Query response with pages */
interface PagesQueryResponse {
  pages?: PageResult[];
  normalized?: Array<{ from: string; to: string }>;
  redirects?: Array<{ from: string; to: string }>;
}

/** Get basic info for one or more pages by title */
export async function getPageInfo(
  config: WikipediaClientConfig,
  titles: string | string[],
): Promise<PageInfo[]> {
  const response = await makeRequest<ApiResponse<PagesQueryResponse>>(config, {
    action: 'query',
    titles: Array.isArray(titles) ? titles.join('|') : titles,
    prop: 'info',
    inprop: 'protection|watchers|visitingwatchers|url|displaytitle|varianttitles',
  });

  return (response.query?.pages || []) as PageInfo[];
}

/** Get basic info for one or more pages by page ID */
export async function getPageInfoByIds(
  config: WikipediaClientConfig,
  pageIds: number | number[],
): Promise<PageInfo[]> {
  const response = await makeRequest<ApiResponse<PagesQueryResponse>>(config, {
    action: 'query',
    pageids: Array.isArray(pageIds) ? pageIds.join('|') : pageIds,
    prop: 'info',
    inprop: 'protection|watchers|visitingwatchers|url|displaytitle|varianttitles',
  });

  return (response.query?.pages || []) as PageInfo[];
}

/** Check if pages exist */
export async function pagesExist(
  config: WikipediaClientConfig,
  titles: string[],
): Promise<Map<string, boolean>> {
  const pages = await getPageInfo(config, titles);
  const result = new Map<string, boolean>();

  for (const page of pages) {
    result.set(page.title, !page.missing);
  }

  return result;
}

/** Get comprehensive page data */
export async function getPage(
  config: WikipediaClientConfig,
  title: string,
  options: {
    /** Include revisions (default: false) */
    revisions?: boolean;
    /** Include categories (default: false) */
    categories?: boolean;
    /** Include links (default: false) */
    links?: boolean;
    /** Include images (default: false) */
    images?: boolean;
    /** Include templates (default: false) */
    templates?: boolean;
    /** Include external links (default: false) */
    extlinks?: boolean;
    /** Include language links (default: false) */
    langlinks?: boolean;
    /** Include page properties (default: true) */
    pageprops?: boolean;
    /** Include coordinates (default: false) */
    coordinates?: boolean;
    /** Include text extract (default: false) */
    extracts?: boolean;
    /** Include page image info (default: false) */
    pageimages?: boolean;
  } = {},
): Promise<WikipediaPage | null> {
  const props: string[] = ['info'];

  if (options.revisions) props.push('revisions');
  if (options.categories) props.push('categories');
  if (options.links) props.push('links');
  if (options.images) props.push('images');
  if (options.templates) props.push('templates');
  if (options.extlinks) props.push('extlinks');
  if (options.langlinks) props.push('langlinks');
  if (options.pageprops !== false) props.push('pageprops');
  if (options.coordinates) props.push('coordinates');
  if (options.extracts) props.push('extracts');
  if (options.pageimages) props.push('pageimages');

  const params: Record<string, unknown> = {
    action: 'query',
    titles: title,
    prop: props.join('|'),
    inprop: 'protection|url|displaytitle',
    redirects: true,
  };

  if (options.revisions) {
    params.rvprop = 'ids|timestamp|user|comment|size|content';
    params.rvlimit = 1;
    params.rvslots = 'main';
  }

  if (options.categories) {
    params.cllimit = 'max';
    params.clprop = 'sortkey|timestamp|hidden';
  }

  if (options.links) {
    params.pllimit = 'max';
  }

  if (options.images) {
    params.imlimit = 'max';
  }

  if (options.templates) {
    params.tllimit = 'max';
  }

  if (options.extlinks) {
    params.ellimit = 'max';
  }

  if (options.langlinks) {
    params.lllimit = 'max';
    params.llprop = 'url|langname|autonym';
  }

  if (options.extracts) {
    params.exintro = true;
    params.explaintext = true;
    params.exlimit = 1;
  }

  if (options.pageimages) {
    params.piprop = 'original|thumbnail';
    params.pithumbsize = 300;
  }

  const response = await makeRequest<ApiResponse<PagesQueryResponse>>(config, params);

  const pages = response.query?.pages || [];
  const page = pages[0];

  if (!page || page.missing) {
    return null;
  }

  return page as WikipediaPage;
}

/** Get page summaries (extracts) for multiple pages */
export async function getPageSummaries(
  config: WikipediaClientConfig,
  titles: string[],
): Promise<PageSummary[]> {
  const response = await makeRequest<ApiResponse<PagesQueryResponse>>(config, {
    action: 'query',
    titles: titles.join('|'),
    prop: 'extracts|pageimages|pageterms',
    exintro: true,
    explaintext: true,
    exlimit: 'max',
    piprop: 'thumbnail',
    pithumbsize: 200,
    redirects: true,
  });

  return (response.query?.pages || []).filter((p) => !p.missing) as PageSummary[];
}

/** List all pages in a namespace */
export function listAllPages(
  config: WikipediaClientConfig,
  params: AllPagesParams = {},
): AsyncGenerator<AllPagesEntry, void, unknown> {
  interface AllPagesResponse {
    allpages?: AllPagesEntry[];
  }

  return paginatedRequest<AllPagesResponse, AllPagesEntry>(
    config,
    {
      action: 'query',
      list: 'allpages',
      apnamespace: params.namespace ?? Namespace.Main,
      apfrom: params.from,
      apto: params.to,
      apprefix: params.prefix,
      apfilterredir: params.filterredir,
      apminsize: params.minsize,
      apmaxsize: params.maxsize,
      apprtype: params.prtype?.join('|'),
      apprlevel: params.prlevel?.join('|'),
      apprfiltercascade: params.prfiltercascade,
      apfilterlanglinks: params.filterlanglinks,
      apdir: params.dir,
      aplimit: params.limit || 'max',
    },
    (response) => response.allpages || [],
  );
}

/** Get all pages (collected) */
export async function getAllPages(
  config: WikipediaClientConfig,
  params: AllPagesParams = {},
  maxPages?: number,
): Promise<AllPagesEntry[]> {
  interface AllPagesResponse {
    allpages?: AllPagesEntry[];
  }

  return collectPaginated<AllPagesResponse, AllPagesEntry>(
    config,
    {
      action: 'query',
      list: 'allpages',
      apnamespace: params.namespace ?? Namespace.Main,
      apfrom: params.from,
      apto: params.to,
      apprefix: params.prefix,
      apfilterredir: params.filterredir,
      apminsize: params.minsize,
      apmaxsize: params.maxsize,
      apdir: params.dir,
      aplimit: params.limit || 'max',
    },
    (response) => response.allpages || [],
    maxPages,
  );
}

/** Get random pages */
export async function getRandomPages(
  config: WikipediaClientConfig,
  params: RandomParams = {},
): Promise<RandomPage[]> {
  interface RandomResponse {
    random?: RandomPage[];
  }

  const response = await makeRequest<ApiResponse<RandomResponse>>(config, {
    action: 'query',
    list: 'random',
    rnnamespace: Array.isArray(params.namespace)
      ? params.namespace.join('|')
      : params.namespace ?? Namespace.Main,
    rnfilterredir: params.filterredir,
    rnlimit: params.limit || 10,
  });

  return response.query?.random || [];
}

/** Get protected titles */
export function listProtectedTitles(
  config: WikipediaClientConfig,
  params: ProtectedTitlesParams = {},
): AsyncGenerator<ProtectedTitle, void, unknown> {
  interface ProtectedTitlesResponse {
    protectedtitles?: ProtectedTitle[];
  }

  return paginatedRequest<ProtectedTitlesResponse, ProtectedTitle>(
    config,
    {
      action: 'query',
      list: 'protectedtitles',
      ptnamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      ptlevel: params.level?.join('|'),
      ptlimit: params.limit || 'max',
      ptdir: params.dir,
      ptstart: params.start,
      ptend: params.end,
      ptprop: params.prop?.join('|'),
    },
    (response) => response.protectedtitles || [],
  );
}

/** Query a special page list */
export async function queryPage(
  config: WikipediaClientConfig,
  page: QueryPageType,
  params: Omit<QueryPageParams, 'page'> = {},
): Promise<QueryPageResult[]> {
  interface QueryPageResponse {
    querypage?: {
      name: string;
      results: QueryPageResult[];
    };
  }

  const response = await makeRequest<ApiResponse<QueryPageResponse>>(config, {
    action: 'query',
    list: 'querypage',
    qppage: page,
    qplimit: params.limit || 'max',
    qpoffset: params.offset,
  });

  return response.query?.querypage?.results || [];
}
