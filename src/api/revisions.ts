/**
 * Revision-related API functions
 */

import type { WikipediaClientConfig } from '../utils/request';
import { makeRequest, paginatedRequest, collectPaginated } from '../utils/request';
import type {
  ApiResponse,
  Revision,
  RevisionQueryParams,
  RevisionCompare,
  Contributor,
  WikiTimestamp,
} from '../types';

/** Query response with revisions */
interface RevisionsQueryResponse {
  pages?: Array<{
    pageid: number;
    ns: number;
    title: string;
    revisions?: Revision[];
  }>;
}

/** Get revisions for a page by title */
export async function getRevisions(
  config: WikipediaClientConfig,
  title: string,
  params: RevisionQueryParams = {},
): Promise<Revision[]> {
  const rvprop = params.props?.join('|') || 'ids|timestamp|user|comment|size';

  const response = await makeRequest<ApiResponse<RevisionsQueryResponse>>(config, {
    action: 'query',
    titles: title,
    prop: 'revisions',
    rvprop,
    rvslots: params.slots || 'main',
    rvlimit: params.limit || 50,
    rvstart: params.start,
    rvend: params.end,
    rvdir: params.dir,
    rvuser: params.user,
    rvexcludeuser: params.excludeuser,
    rvtag: params.tag,
  });

  const page = response.query?.pages?.[0];
  return page?.revisions || [];
}

/** Get revisions for a page by ID */
export async function getRevisionsByPageId(
  config: WikipediaClientConfig,
  pageId: number,
  params: RevisionQueryParams = {},
): Promise<Revision[]> {
  const rvprop = params.props?.join('|') || 'ids|timestamp|user|comment|size';

  const response = await makeRequest<ApiResponse<RevisionsQueryResponse>>(config, {
    action: 'query',
    pageids: pageId,
    prop: 'revisions',
    rvprop,
    rvslots: params.slots || 'main',
    rvlimit: params.limit || 50,
    rvstart: params.start,
    rvend: params.end,
    rvdir: params.dir,
    rvuser: params.user,
    rvexcludeuser: params.excludeuser,
    rvtag: params.tag,
  });

  const page = response.query?.pages?.[0];
  return page?.revisions || [];
}

/** Get a specific revision by ID */
export async function getRevisionById(
  config: WikipediaClientConfig,
  revId: number,
  includeContent: boolean = false,
): Promise<Revision | null> {
  const rvprop = includeContent
    ? 'ids|timestamp|user|userid|comment|size|sha1|contentmodel|content|tags'
    : 'ids|timestamp|user|userid|comment|size|sha1|contentmodel|tags';

  const response = await makeRequest<ApiResponse<RevisionsQueryResponse>>(config, {
    action: 'query',
    revids: revId,
    prop: 'revisions',
    rvprop,
    rvslots: 'main',
  });

  const page = response.query?.pages?.[0];
  return page?.revisions?.[0] || null;
}

/** Get multiple revisions by IDs */
export async function getRevisionsByIds(
  config: WikipediaClientConfig,
  revIds: number[],
  includeContent: boolean = false,
): Promise<Map<number, Revision>> {
  const rvprop = includeContent
    ? 'ids|timestamp|user|userid|comment|size|sha1|contentmodel|content|tags'
    : 'ids|timestamp|user|userid|comment|size|sha1|contentmodel|tags';

  const response = await makeRequest<ApiResponse<RevisionsQueryResponse>>(config, {
    action: 'query',
    revids: revIds.join('|'),
    prop: 'revisions',
    rvprop,
    rvslots: 'main',
  });

  const result = new Map<number, Revision>();

  for (const page of response.query?.pages || []) {
    for (const rev of page.revisions || []) {
      result.set(rev.revid, rev);
    }
  }

  return result;
}

/** Iterate through all revisions of a page */
export function listRevisions(
  config: WikipediaClientConfig,
  title: string,
  params: RevisionQueryParams = {},
): AsyncGenerator<Revision, void, unknown> {
  const rvprop = params.props?.join('|') || 'ids|timestamp|user|comment|size';

  return paginatedRequest<RevisionsQueryResponse, Revision>(
    config,
    {
      action: 'query',
      titles: title,
      prop: 'revisions',
      rvprop,
      rvslots: params.slots || 'main',
      rvlimit: params.limit || 'max',
      rvstart: params.start,
      rvend: params.end,
      rvdir: params.dir || 'older',
      rvuser: params.user,
      rvexcludeuser: params.excludeuser,
      rvtag: params.tag,
    },
    (response) => response.pages?.[0]?.revisions || [],
  );
}

/** Get all revisions (collected) */
export async function getAllRevisions(
  config: WikipediaClientConfig,
  title: string,
  params: RevisionQueryParams = {},
  maxRevisions?: number,
): Promise<Revision[]> {
  const revisions: Revision[] = [];

  for await (const rev of listRevisions(config, title, params)) {
    revisions.push(rev);
    if (maxRevisions && revisions.length >= maxRevisions) {
      break;
    }
  }

  return revisions;
}

/** Compare two revisions */
export async function compareRevisions(
  config: WikipediaClientConfig,
  fromRev: number,
  toRev: number,
): Promise<RevisionCompare> {
  interface CompareResponse {
    compare: RevisionCompare;
  }

  const response = await makeRequest<CompareResponse>(config, {
    action: 'compare',
    fromrev: fromRev,
    torev: toRev,
  });

  return response.compare;
}

/** Compare a revision to its parent */
export async function compareToParent(
  config: WikipediaClientConfig,
  revId: number,
): Promise<RevisionCompare> {
  interface CompareResponse {
    compare: RevisionCompare;
  }

  const response = await makeRequest<CompareResponse>(config, {
    action: 'compare',
    fromrev: revId,
    torelative: 'prev',
  });

  return response.compare;
}

/** Get contributors to a page */
export async function getContributors(
  config: WikipediaClientConfig,
  title: string,
  limit?: number,
): Promise<Contributor[]> {
  interface ContributorsResponse {
    pages?: Array<{
      pageid: number;
      ns: number;
      title: string;
      anoncontributors?: number;
      contributors?: Contributor[];
    }>;
  }

  const response = await makeRequest<ApiResponse<ContributorsResponse>>(config, {
    action: 'query',
    titles: title,
    prop: 'contributors',
    pclimit: limit || 'max',
  });

  const page = response.query?.pages?.[0];
  return page?.contributors || [];
}

/** List all revisions across the wiki */
export function listAllRevisions(
  config: WikipediaClientConfig,
  params: {
    user?: string;
    namespace?: number | number[];
    start?: WikiTimestamp;
    end?: WikiTimestamp;
    dir?: 'newer' | 'older';
    tag?: string;
    limit?: number;
  } = {},
): AsyncGenerator<Revision & { pageid: number; ns: number; title: string }, void, unknown> {
  interface AllRevisionsResponse {
    allrevisions?: Array<{
      pageid: number;
      ns: number;
      title: string;
      revisions: Revision[];
    }>;
  }

  type RevisionWithPage = Revision & { pageid: number; ns: number; title: string };

  return paginatedRequest<AllRevisionsResponse, RevisionWithPage>(
    config,
    {
      action: 'query',
      list: 'allrevisions',
      arvprop: 'ids|timestamp|user|comment|size|tags',
      arvuser: params.user,
      arvnamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      arvstart: params.start,
      arvend: params.end,
      arvdir: params.dir || 'older',
      arvtag: params.tag,
      arvlimit: params.limit || 'max',
    },
    (response) => {
      const results: RevisionWithPage[] = [];
      for (const page of response.allrevisions || []) {
        for (const rev of page.revisions) {
          results.push({
            ...rev,
            pageid: page.pageid,
            ns: page.ns,
            title: page.title,
          });
        }
      }
      return results;
    },
  );
}
