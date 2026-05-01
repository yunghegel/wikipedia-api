/**
 * Links-related API functions
 */

import type { WikipediaClientConfig } from '../utils/request';
import { makeRequest, paginatedRequest, collectPaginated } from '../utils/request';
import { Namespace } from '../types';
import type {
  ApiResponse,
  WikiLink,
  ExternalLink,
  InterwikiLink,
  LanguageLink,
  Backlink,
  PageRedirect,
  LinksParams,
  ExtLinksParams,
  IWLinksParams,
  LangLinksParams,
  BacklinksParams,
  LinksHereParams,
  RedirectsParams,
  AllLinksParams,
  AllLinksEntry,
  PageIdentifier,
} from '../types';

/** Query response with links */
interface LinksQueryResponse {
  pages?: Array<
    PageIdentifier & {
      links?: WikiLink[];
      extlinks?: ExternalLink[];
      iwlinks?: InterwikiLink[];
      langlinks?: LanguageLink[];
      linkshere?: Backlink[];
      redirects?: PageRedirect[];
    }
  >;
}

/** Get internal links from a page */
export async function getPageLinks(
  config: WikipediaClientConfig,
  title: string,
  params: LinksParams = {},
): Promise<WikiLink[]> {
  const response = await makeRequest<ApiResponse<LinksQueryResponse>>(config, {
    action: 'query',
    titles: title,
    prop: 'links',
    plnamespace: Array.isArray(params.namespace)
      ? params.namespace.join('|')
      : params.namespace,
    pllimit: params.limit || 'max',
    pltitles: params.titles?.join('|'),
    pldir: params.dir,
  });

  const page = response.query?.pages?.[0];
  return page?.links || [];
}

/** List all links from a page (paginated) */
export function listPageLinks(
  config: WikipediaClientConfig,
  title: string,
  params: LinksParams = {},
): AsyncGenerator<WikiLink, void, unknown> {
  return paginatedRequest<LinksQueryResponse, WikiLink>(
    config,
    {
      action: 'query',
      titles: title,
      prop: 'links',
      plnamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      pllimit: params.limit || 'max',
      pltitles: params.titles?.join('|'),
      pldir: params.dir,
    },
    (response) => response.pages?.[0]?.links || [],
  );
}

/** Get external links from a page */
export async function getExternalLinks(
  config: WikipediaClientConfig,
  title: string,
  params: ExtLinksParams = {},
): Promise<ExternalLink[]> {
  const response = await makeRequest<ApiResponse<LinksQueryResponse>>(config, {
    action: 'query',
    titles: title,
    prop: 'extlinks',
    ellimit: params.limit || 'max',
    elprotocol: params.protocol,
    elquery: params.query,
    elexpandurl: params.expandurl,
  });

  const page = response.query?.pages?.[0];
  return page?.extlinks || [];
}

/** Get interwiki links from a page */
export async function getInterwikiLinks(
  config: WikipediaClientConfig,
  title: string,
  params: IWLinksParams = {},
): Promise<InterwikiLink[]> {
  const response = await makeRequest<ApiResponse<LinksQueryResponse>>(config, {
    action: 'query',
    titles: title,
    prop: 'iwlinks',
    iwlimit: params.limit || 'max',
    iwprefix: params.prefix,
    iwtitle: params.title,
    iwdir: params.dir,
    iwprop: params.prop?.join('|'),
  });

  const page = response.query?.pages?.[0];
  return page?.iwlinks || [];
}

/** Get language links from a page */
export async function getLanguageLinks(
  config: WikipediaClientConfig,
  title: string,
  params: LangLinksParams = {},
): Promise<LanguageLink[]> {
  const response = await makeRequest<ApiResponse<LinksQueryResponse>>(config, {
    action: 'query',
    titles: title,
    prop: 'langlinks',
    lllimit: params.limit || 'max',
    lllang: params.lang,
    lltitle: params.title,
    lldir: params.dir,
    llinlanguagecode: params.inlanguagecode,
    llprop: params.prop?.join('|') || 'url|langname|autonym',
  });

  const page = response.query?.pages?.[0];
  return page?.langlinks || [];
}

/** Get pages linking to a page (linkshere) */
export async function getLinksHere(
  config: WikipediaClientConfig,
  title: string,
  params: LinksHereParams = {},
): Promise<Backlink[]> {
  const response = await makeRequest<ApiResponse<LinksQueryResponse>>(config, {
    action: 'query',
    titles: title,
    prop: 'linkshere',
    lhprop: params.prop?.join('|') || 'pageid|title|redirect',
    lhnamespace: Array.isArray(params.namespace)
      ? params.namespace.join('|')
      : params.namespace,
    lhshow: params.show?.join('|'),
    lhlimit: params.limit || 'max',
  });

  const page = response.query?.pages?.[0];
  return page?.linkshere || [];
}

/** List all pages linking here (paginated) */
export function listLinksHere(
  config: WikipediaClientConfig,
  title: string,
  params: LinksHereParams = {},
): AsyncGenerator<Backlink, void, unknown> {
  return paginatedRequest<LinksQueryResponse, Backlink>(
    config,
    {
      action: 'query',
      titles: title,
      prop: 'linkshere',
      lhprop: params.prop?.join('|') || 'pageid|title|redirect',
      lhnamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      lhshow: params.show?.join('|'),
      lhlimit: params.limit || 'max',
    },
    (response) => response.pages?.[0]?.linkshere || [],
  );
}

/** Get redirects to a page */
export async function getRedirects(
  config: WikipediaClientConfig,
  title: string,
  params: RedirectsParams = {},
): Promise<PageRedirect[]> {
  const response = await makeRequest<ApiResponse<LinksQueryResponse>>(config, {
    action: 'query',
    titles: title,
    prop: 'redirects',
    rdprop: params.prop?.join('|') || 'pageid|title|fragment',
    rdnamespace: Array.isArray(params.namespace)
      ? params.namespace.join('|')
      : params.namespace,
    rdshow: params.show?.join('|'),
    rdlimit: params.limit || 'max',
  });

  const page = response.query?.pages?.[0];
  return page?.redirects || [];
}

/** Get backlinks (pages linking to a title) via list query */
export function listBacklinks(
  config: WikipediaClientConfig,
  title: string,
  params: Omit<BacklinksParams, 'title'> = {},
): AsyncGenerator<Backlink, void, unknown> {
  interface BacklinksResponse {
    backlinks?: Backlink[];
  }

  return paginatedRequest<BacklinksResponse, Backlink>(
    config,
    {
      action: 'query',
      list: 'backlinks',
      bltitle: title,
      blnamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      bldir: params.dir,
      blfilterredir: params.filterredir,
      bllimit: params.limit || 'max',
      blredirect: params.redirect,
    },
    (response) => response.backlinks || [],
  );
}

/** Get all backlinks (collected) */
export async function getBacklinks(
  config: WikipediaClientConfig,
  title: string,
  params: Omit<BacklinksParams, 'title'> = {},
  maxBacklinks?: number,
): Promise<Backlink[]> {
  interface BacklinksResponse {
    backlinks?: Backlink[];
  }

  return collectPaginated<BacklinksResponse, Backlink>(
    config,
    {
      action: 'query',
      list: 'backlinks',
      bltitle: title,
      blnamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      bldir: params.dir,
      blfilterredir: params.filterredir,
      bllimit: params.limit || 'max',
      blredirect: params.redirect,
    },
    (response) => response.backlinks || [],
    maxBacklinks,
  );
}

/** List all links on the wiki */
export function listAllLinks(
  config: WikipediaClientConfig,
  params: AllLinksParams = {},
): AsyncGenerator<AllLinksEntry, void, unknown> {
  interface AllLinksResponse {
    alllinks?: AllLinksEntry[];
  }

  return paginatedRequest<AllLinksResponse, AllLinksEntry>(
    config,
    {
      action: 'query',
      list: 'alllinks',
      alfrom: params.from,
      alto: params.to,
      alprefix: params.prefix,
      alnamespace: params.namespace ?? Namespace.Main,
      allimit: params.limit || 'max',
      aldir: params.dir,
      alprop: params.prop?.join('|'),
      alunique: params.unique,
    },
    (response) => response.alllinks || [],
  );
}

/** Find pages using a specific external URL */
export function listExternalUrlUsage(
  config: WikipediaClientConfig,
  url: string,
  params: {
    namespace?: Namespace | Namespace[];
    protocol?: string;
    limit?: number;
  } = {},
): AsyncGenerator<PageIdentifier & { url: string }, void, unknown> {
  interface ExtUrlUsageResponse {
    exturlusage?: Array<PageIdentifier & { url: string }>;
  }

  return paginatedRequest<ExtUrlUsageResponse, PageIdentifier & { url: string }>(
    config,
    {
      action: 'query',
      list: 'exturlusage',
      euquery: url,
      eunamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      euprotocol: params.protocol,
      eulimit: params.limit || 'max',
      euprop: 'ids|title|url',
    },
    (response) => response.exturlusage || [],
  );
}

/** Get pages using an external URL (collected) */
export async function getExternalUrlUsage(
  config: WikipediaClientConfig,
  url: string,
  params: {
    namespace?: Namespace | Namespace[];
    protocol?: string;
    limit?: number;
  } = {},
  maxPages?: number,
): Promise<Array<PageIdentifier & { url: string }>> {
  interface ExtUrlUsageResponse {
    exturlusage?: Array<PageIdentifier & { url: string }>;
  }

  return collectPaginated<ExtUrlUsageResponse, PageIdentifier & { url: string }>(
    config,
    {
      action: 'query',
      list: 'exturlusage',
      euquery: url,
      eunamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      euprotocol: params.protocol,
      eulimit: params.limit || 'max',
      euprop: 'ids|title|url',
    },
    (response) => response.exturlusage || [],
    maxPages,
  );
}
