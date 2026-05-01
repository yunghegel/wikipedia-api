/**
 * Category-related API functions
 */

import type { WikipediaClientConfig } from '../utils/request';
import { makeRequest, paginatedRequest, collectPaginated } from '../utils/request';
import type {
  ApiResponse,
  PageCategory,
  CategoryInfo,
  CategoryMember,
  CategoryMembersParams,
  PageCategoriesParams,
  AllCategoriesParams,
  AllCategoriesEntry,
  PageIdentifier,
} from '../types';
import { Namespace } from '../types';

/** Query response with categories */
interface CategoriesQueryResponse {
  pages?: Array<
    PageIdentifier & {
      categories?: PageCategory[];
      categoryinfo?: CategoryInfo;
    }
  >;
}

/** Get categories a page belongs to */
export async function getPageCategories(
  config: WikipediaClientConfig,
  title: string,
  params: PageCategoriesParams = {},
): Promise<PageCategory[]> {
  const response = await makeRequest<ApiResponse<CategoriesQueryResponse>>(config, {
    action: 'query',
    titles: title,
    prop: 'categories',
    clprop: params.prop?.join('|') || 'sortkey|timestamp|hidden',
    clshow: params.show?.join('|'),
    cllimit: params.limit || 'max',
    clcategories: params.categories?.join('|'),
  });

  const page = response.query?.pages?.[0];
  return page?.categories || [];
}

/** Get category info (size, subcats, etc.) */
export async function getCategoryInfo(
  config: WikipediaClientConfig,
  categoryTitle: string,
): Promise<CategoryInfo | null> {
  // Ensure "Category:" prefix
  const title = categoryTitle.startsWith('Category:')
    ? categoryTitle
    : `Category:${categoryTitle}`;

  const response = await makeRequest<ApiResponse<CategoriesQueryResponse>>(config, {
    action: 'query',
    titles: title,
    prop: 'categoryinfo',
  });

  const page = response.query?.pages?.[0];
  return page?.categoryinfo || null;
}

/** Get multiple category infos */
export async function getCategoryInfoBatch(
  config: WikipediaClientConfig,
  categoryTitles: string[],
): Promise<Map<string, CategoryInfo>> {
  const titles = categoryTitles.map((t) =>
    t.startsWith('Category:') ? t : `Category:${t}`,
  );

  const response = await makeRequest<ApiResponse<CategoriesQueryResponse>>(config, {
    action: 'query',
    titles: titles.join('|'),
    prop: 'categoryinfo',
  });

  const result = new Map<string, CategoryInfo>();

  for (const page of response.query?.pages || []) {
    if (page.categoryinfo) {
      result.set(page.title, page.categoryinfo);
    }
  }

  return result;
}

/** List members of a category */
export function listCategoryMembers(
  config: WikipediaClientConfig,
  categoryTitle: string,
  params: Omit<CategoryMembersParams, 'title' | 'pageid'> = {},
): AsyncGenerator<CategoryMember, void, unknown> {
  interface CategoryMembersResponse {
    categorymembers?: CategoryMember[];
  }

  const title = categoryTitle.startsWith('Category:')
    ? categoryTitle
    : `Category:${categoryTitle}`;

  return paginatedRequest<CategoryMembersResponse, CategoryMember>(
    config,
    {
      action: 'query',
      list: 'categorymembers',
      cmtitle: title,
      cmprop: params.prop?.join('|') || 'ids|title|sortkey|type|timestamp',
      cmnamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      cmtype: Array.isArray(params.type) ? params.type.join('|') : params.type,
      cmlimit: params.limit || 'max',
      cmsort: params.sort,
      cmdir: params.dir,
      cmstart: params.start,
      cmend: params.end,
      cmstarthexsortkey: params.starthexsortkey,
      cmendhexsortkey: params.endhexsortkey,
    },
    (response) => response.categorymembers || [],
  );
}

/** Get all category members (collected) */
export async function getCategoryMembers(
  config: WikipediaClientConfig,
  categoryTitle: string,
  params: Omit<CategoryMembersParams, 'title' | 'pageid'> = {},
  maxMembers?: number,
): Promise<CategoryMember[]> {
  interface CategoryMembersResponse {
    categorymembers?: CategoryMember[];
  }

  const title = categoryTitle.startsWith('Category:')
    ? categoryTitle
    : `Category:${categoryTitle}`;

  return collectPaginated<CategoryMembersResponse, CategoryMember>(
    config,
    {
      action: 'query',
      list: 'categorymembers',
      cmtitle: title,
      cmprop: params.prop?.join('|') || 'ids|title|sortkey|type|timestamp',
      cmnamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      cmtype: Array.isArray(params.type) ? params.type.join('|') : params.type,
      cmlimit: params.limit || 'max',
      cmsort: params.sort,
      cmdir: params.dir,
    },
    (response) => response.categorymembers || [],
    maxMembers,
  );
}

/** Get subcategories of a category */
export async function getSubcategories(
  config: WikipediaClientConfig,
  categoryTitle: string,
  maxSubcats?: number,
): Promise<CategoryMember[]> {
  return getCategoryMembers(
    config,
    categoryTitle,
    { type: 'subcat' },
    maxSubcats,
  );
}

/** Get pages (articles) in a category */
export async function getCategoryPages(
  config: WikipediaClientConfig,
  categoryTitle: string,
  maxPages?: number,
): Promise<CategoryMember[]> {
  return getCategoryMembers(
    config,
    categoryTitle,
    { type: 'page', namespace: Namespace.Main },
    maxPages,
  );
}

/** Get files in a category */
export async function getCategoryFiles(
  config: WikipediaClientConfig,
  categoryTitle: string,
  maxFiles?: number,
): Promise<CategoryMember[]> {
  return getCategoryMembers(
    config,
    categoryTitle,
    { type: 'file' },
    maxFiles,
  );
}

/** List all categories on the wiki */
export function listAllCategories(
  config: WikipediaClientConfig,
  params: AllCategoriesParams = {},
): AsyncGenerator<AllCategoriesEntry, void, unknown> {
  interface AllCategoriesResponse {
    allcategories?: AllCategoriesEntry[];
  }

  return paginatedRequest<AllCategoriesResponse, AllCategoriesEntry>(
    config,
    {
      action: 'query',
      list: 'allcategories',
      acfrom: params.from,
      acto: params.to,
      acprefix: params.prefix,
      acdir: params.dir,
      acmin: params.min,
      acmax: params.max,
      aclimit: params.limit || 'max',
      acprop: params.prop?.join('|'),
    },
    (response) => response.allcategories || [],
  );
}

/** Get all categories (collected) */
export async function getAllCategories(
  config: WikipediaClientConfig,
  params: AllCategoriesParams = {},
  maxCategories?: number,
): Promise<AllCategoriesEntry[]> {
  interface AllCategoriesResponse {
    allcategories?: AllCategoriesEntry[];
  }

  return collectPaginated<AllCategoriesResponse, AllCategoriesEntry>(
    config,
    {
      action: 'query',
      list: 'allcategories',
      acfrom: params.from,
      acto: params.to,
      acprefix: params.prefix,
      acdir: params.dir,
      acmin: params.min,
      acmax: params.max,
      aclimit: params.limit || 'max',
      acprop: params.prop?.join('|') || 'size|hidden',
    },
    (response) => response.allcategories || [],
    maxCategories,
  );
}

/** Recursively get all pages in a category tree */
export async function getCategoryTree(
  config: WikipediaClientConfig,
  categoryTitle: string,
  options: {
    maxDepth?: number;
    maxPagesPerCategory?: number;
    includeSubcategories?: boolean;
  } = {},
): Promise<{
  pages: CategoryMember[];
  subcategories: string[];
}> {
  const { maxDepth = 3, maxPagesPerCategory = 100, includeSubcategories = true } = options;

  const allPages: CategoryMember[] = [];
  const allSubcategories: string[] = [];
  const visited = new Set<string>();

  async function processCategory(catTitle: string, depth: number): Promise<void> {
    if (depth > maxDepth || visited.has(catTitle)) {
      return;
    }

    visited.add(catTitle);

    // Get pages in this category
    const pages = await getCategoryPages(config, catTitle, maxPagesPerCategory);
    allPages.push(...pages);

    // Get subcategories if requested
    if (includeSubcategories && depth < maxDepth) {
      const subcats = await getSubcategories(config, catTitle);

      for (const subcat of subcats) {
        allSubcategories.push(subcat.title);
        await processCategory(subcat.title, depth + 1);
      }
    }
  }

  await processCategory(categoryTitle, 0);

  return {
    pages: allPages,
    subcategories: allSubcategories,
  };
}
