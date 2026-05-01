/**
 * Template-related API functions
 */

import type { WikipediaClientConfig } from '../utils/request';
import { makeRequest, paginatedRequest, collectPaginated } from '../utils/request';
import type {
  ApiResponse,
  PageTemplate,
  TransclusionTarget,
  TemplatesParams,
  TranscludedinParams,
  EmbeddedinParams,
  EmbeddedinResult,
  AllTransclusionsParams,
  AllTransclusionsEntry,
  PageIdentifier,
} from '../types';
import { Namespace } from '../types';

/** Query response with templates */
interface TemplatesQueryResponse {
  pages?: Array<
    PageIdentifier & {
      templates?: PageTemplate[];
      transcludedin?: TransclusionTarget[];
    }
  >;
}

/** Get templates used on a page */
export async function getPageTemplates(
  config: WikipediaClientConfig,
  title: string,
  params: TemplatesParams = {},
): Promise<PageTemplate[]> {
  const response = await makeRequest<ApiResponse<TemplatesQueryResponse>>(config, {
    action: 'query',
    titles: title,
    prop: 'templates',
    tlnamespace: Array.isArray(params.namespace)
      ? params.namespace.join('|')
      : params.namespace,
    tllimit: params.limit || 'max',
    tltemplates: params.templates?.join('|'),
    tldir: params.dir,
  });

  const page = response.query?.pages?.[0];
  return page?.templates || [];
}

/** List all templates on a page (paginated) */
export function listPageTemplates(
  config: WikipediaClientConfig,
  title: string,
  params: TemplatesParams = {},
): AsyncGenerator<PageTemplate, void, unknown> {
  return paginatedRequest<TemplatesQueryResponse, PageTemplate>(
    config,
    {
      action: 'query',
      titles: title,
      prop: 'templates',
      tlnamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      tllimit: params.limit || 'max',
      tltemplates: params.templates?.join('|'),
      tldir: params.dir,
    },
    (response) => response.pages?.[0]?.templates || [],
  );
}

/** Get pages that transclude a template */
export async function getTranscludedin(
  config: WikipediaClientConfig,
  title: string,
  params: TranscludedinParams = {},
): Promise<TransclusionTarget[]> {
  const response = await makeRequest<ApiResponse<TemplatesQueryResponse>>(config, {
    action: 'query',
    titles: title,
    prop: 'transcludedin',
    tiprop: params.prop?.join('|') || 'pageid|title|redirect',
    tinamespace: Array.isArray(params.namespace)
      ? params.namespace.join('|')
      : params.namespace,
    tishow: params.show?.join('|'),
    tilimit: params.limit || 'max',
  });

  const page = response.query?.pages?.[0];
  return page?.transcludedin || [];
}

/** List all pages transcluding a template (paginated) */
export function listTranscludedin(
  config: WikipediaClientConfig,
  title: string,
  params: TranscludedinParams = {},
): AsyncGenerator<TransclusionTarget, void, unknown> {
  return paginatedRequest<TemplatesQueryResponse, TransclusionTarget>(
    config,
    {
      action: 'query',
      titles: title,
      prop: 'transcludedin',
      tiprop: params.prop?.join('|') || 'pageid|title|redirect',
      tinamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      tishow: params.show?.join('|'),
      tilimit: params.limit || 'max',
    },
    (response) => response.pages?.[0]?.transcludedin || [],
  );
}

/** Get pages embedding a page (via list=embeddedin) */
export function listEmbeddedin(
  config: WikipediaClientConfig,
  title: string,
  params: Omit<EmbeddedinParams, 'title' | 'pageid'> = {},
): AsyncGenerator<EmbeddedinResult, void, unknown> {
  interface EmbeddedinResponse {
    embeddedin?: EmbeddedinResult[];
  }

  return paginatedRequest<EmbeddedinResponse, EmbeddedinResult>(
    config,
    {
      action: 'query',
      list: 'embeddedin',
      eititle: title,
      einamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      eidir: params.dir,
      eifilterredir: params.filterredir,
      eilimit: params.limit || 'max',
    },
    (response) => response.embeddedin || [],
  );
}

/** Get all pages embedding a page (collected) */
export async function getEmbeddedin(
  config: WikipediaClientConfig,
  title: string,
  params: Omit<EmbeddedinParams, 'title' | 'pageid'> = {},
  maxPages?: number,
): Promise<EmbeddedinResult[]> {
  interface EmbeddedinResponse {
    embeddedin?: EmbeddedinResult[];
  }

  return collectPaginated<EmbeddedinResponse, EmbeddedinResult>(
    config,
    {
      action: 'query',
      list: 'embeddedin',
      eititle: title,
      einamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      eidir: params.dir,
      eifilterredir: params.filterredir,
      eilimit: params.limit || 'max',
    },
    (response) => response.embeddedin || [],
    maxPages,
  );
}

/** List all transclusions on the wiki */
export function listAllTransclusions(
  config: WikipediaClientConfig,
  params: AllTransclusionsParams = {},
): AsyncGenerator<AllTransclusionsEntry, void, unknown> {
  interface AllTransclusionsResponse {
    alltransclusions?: AllTransclusionsEntry[];
  }

  return paginatedRequest<AllTransclusionsResponse, AllTransclusionsEntry>(
    config,
    {
      action: 'query',
      list: 'alltransclusions',
      atfrom: params.from,
      atto: params.to,
      atprefix: params.prefix,
      atnamespace: params.namespace ?? Namespace.Template,
      atunique: params.unique,
      atprop: params.prop?.join('|'),
      atdir: params.dir,
      atlimit: params.limit || 'max',
    },
    (response) => response.alltransclusions || [],
  );
}

/** Get pages using a template (convenience wrapper) */
export async function getTemplateUsage(
  config: WikipediaClientConfig,
  templateName: string,
  params: {
    namespace?: Namespace | Namespace[];
    limit?: number;
  } = {},
  maxPages?: number,
): Promise<EmbeddedinResult[]> {
  // Ensure "Template:" prefix
  const title = templateName.startsWith('Template:')
    ? templateName
    : `Template:${templateName}`;

  return getEmbeddedin(config, title, {
    namespace: params.namespace,
    limit: params.limit,
  }, maxPages);
}

/** Count pages using a template */
export async function countTemplateUsage(
  config: WikipediaClientConfig,
  templateName: string,
  namespace?: Namespace | Namespace[],
): Promise<number> {
  const title = templateName.startsWith('Template:')
    ? templateName
    : `Template:${templateName}`;

  let count = 0;
  for await (const _ of listEmbeddedin(config, title, { namespace })) {
    count++;
  }

  return count;
}

/** Check if a page uses a specific template */
export async function pageUsesTemplate(
  config: WikipediaClientConfig,
  pageTitle: string,
  templateName: string,
): Promise<boolean> {
  const template = templateName.startsWith('Template:')
    ? templateName
    : `Template:${templateName}`;

  const templates = await getPageTemplates(config, pageTitle, {
    templates: [template],
  });

  return templates.length > 0;
}

/** Get all templates used in a category of pages */
export async function getTemplatesInCategory(
  config: WikipediaClientConfig,
  categoryTitle: string,
  maxPages: number = 100,
): Promise<Map<string, number>> {
  // Import dynamically to avoid circular dependencies
  const { getCategoryMembers } = await import('./categories');

  const templateCounts = new Map<string, number>();
  const pages = await getCategoryMembers(config, categoryTitle, {
    type: 'page',
    namespace: Namespace.Main,
  }, maxPages);

  for (const page of pages) {
    const templates = await getPageTemplates(config, page.title);
    for (const template of templates) {
      const count = templateCounts.get(template.title) || 0;
      templateCounts.set(template.title, count + 1);
    }
  }

  return templateCounts;
}
