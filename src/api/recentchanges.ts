/**
 * Recent changes and log events API functions
 */

import type { WikipediaClientConfig } from '../utils/request';
import { makeRequest, paginatedRequest, collectPaginated } from '../utils/request';
import type {
  ApiResponse,
  RecentChange,
  RecentChangesParams,
  LogEvent,
  LogEventsParams,
  LogType,
  WikiTimestamp,
} from '../types';
import { Namespace } from '../types';

/** Query response with recent changes */
interface RecentChangesQueryResponse {
  recentchanges?: RecentChange[];
  logevents?: LogEvent[];
}

/** Get recent changes */
export async function getRecentChanges(
  config: WikipediaClientConfig,
  params: RecentChangesParams = {},
): Promise<RecentChange[]> {
  const response = await makeRequest<ApiResponse<RecentChangesQueryResponse>>(config, {
    action: 'query',
    list: 'recentchanges',
    rcstart: params.start,
    rcend: params.end,
    rcdir: params.dir,
    rcnamespace: Array.isArray(params.namespace)
      ? params.namespace.join('|')
      : params.namespace,
    rcuser: params.user,
    rcexcludeuser: params.excludeuser,
    rctag: params.tag,
    rcprop:
      params.prop?.join('|') ||
      'user|userid|comment|timestamp|title|ids|sizes|redirect|patrolled|tags',
    rcshow: params.show?.join('|'),
    rclimit: params.limit || 50,
    rctype: Array.isArray(params.type) ? params.type.join('|') : params.type,
    rctoponly: params.toponly,
    rctitle: params.title,
  });

  return response.query?.recentchanges || [];
}

/** Iterate through recent changes (paginated) */
export function listRecentChanges(
  config: WikipediaClientConfig,
  params: RecentChangesParams = {},
): AsyncGenerator<RecentChange, void, unknown> {
  return paginatedRequest<RecentChangesQueryResponse, RecentChange>(
    config,
    {
      action: 'query',
      list: 'recentchanges',
      rcstart: params.start,
      rcend: params.end,
      rcdir: params.dir || 'older',
      rcnamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      rcuser: params.user,
      rcexcludeuser: params.excludeuser,
      rctag: params.tag,
      rcprop:
        params.prop?.join('|') ||
        'user|userid|comment|timestamp|title|ids|sizes|redirect|patrolled|tags',
      rcshow: params.show?.join('|'),
      rclimit: params.limit || 'max',
      rctype: Array.isArray(params.type) ? params.type.join('|') : params.type,
      rctoponly: params.toponly,
      rctitle: params.title,
    },
    (response) => response.recentchanges || [],
  );
}

/** Get all recent changes (collected) */
export async function getAllRecentChanges(
  config: WikipediaClientConfig,
  params: RecentChangesParams = {},
  maxChanges?: number,
): Promise<RecentChange[]> {
  return collectPaginated<RecentChangesQueryResponse, RecentChange>(
    config,
    {
      action: 'query',
      list: 'recentchanges',
      rcstart: params.start,
      rcend: params.end,
      rcdir: params.dir || 'older',
      rcnamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      rcuser: params.user,
      rctag: params.tag,
      rcprop:
        params.prop?.join('|') ||
        'user|userid|comment|timestamp|title|ids|sizes|redirect|tags',
      rcshow: params.show?.join('|'),
      rclimit: params.limit || 'max',
      rctype: Array.isArray(params.type) ? params.type.join('|') : params.type,
    },
    (response) => response.recentchanges || [],
    maxChanges,
  );
}

/** Get log events */
export async function getLogEvents(
  config: WikipediaClientConfig,
  params: LogEventsParams = {},
): Promise<LogEvent[]> {
  const response = await makeRequest<ApiResponse<RecentChangesQueryResponse>>(config, {
    action: 'query',
    list: 'logevents',
    leprop:
      params.prop?.join('|') ||
      'ids|title|type|user|userid|timestamp|comment|details|tags',
    letype: params.type,
    leaction: params.action,
    lestart: params.start,
    leend: params.end,
    ledir: params.dir,
    leuser: params.user,
    letitle: params.title,
    lenamespace: Array.isArray(params.namespace)
      ? params.namespace.join('|')
      : params.namespace,
    leprefix: params.prefix,
    letag: params.tag,
    lelimit: params.limit || 50,
  });

  return response.query?.logevents || [];
}

/** Iterate through log events (paginated) */
export function listLogEvents(
  config: WikipediaClientConfig,
  params: LogEventsParams = {},
): AsyncGenerator<LogEvent, void, unknown> {
  return paginatedRequest<RecentChangesQueryResponse, LogEvent>(
    config,
    {
      action: 'query',
      list: 'logevents',
      leprop:
        params.prop?.join('|') ||
        'ids|title|type|user|userid|timestamp|comment|details|tags',
      letype: params.type,
      leaction: params.action,
      lestart: params.start,
      leend: params.end,
      ledir: params.dir || 'older',
      leuser: params.user,
      letitle: params.title,
      lenamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      leprefix: params.prefix,
      letag: params.tag,
      lelimit: params.limit || 'max',
    },
    (response) => response.logevents || [],
  );
}

/** Get all log events (collected) */
export async function getAllLogEvents(
  config: WikipediaClientConfig,
  params: LogEventsParams = {},
  maxEvents?: number,
): Promise<LogEvent[]> {
  return collectPaginated<RecentChangesQueryResponse, LogEvent>(
    config,
    {
      action: 'query',
      list: 'logevents',
      leprop:
        params.prop?.join('|') ||
        'ids|title|type|user|userid|timestamp|comment|details|tags',
      letype: params.type,
      leaction: params.action,
      lestart: params.start,
      leend: params.end,
      ledir: params.dir || 'older',
      leuser: params.user,
      letitle: params.title,
      letag: params.tag,
      lelimit: params.limit || 'max',
    },
    (response) => response.logevents || [],
    maxEvents,
  );
}

/** Get recent edits to articles */
export async function getRecentArticleEdits(
  config: WikipediaClientConfig,
  limit: number = 50,
): Promise<RecentChange[]> {
  return getRecentChanges(config, {
    namespace: Namespace.Main,
    type: 'edit',
    limit,
    show: ['!bot', '!minor'],
  });
}

/** Get recent new pages */
export async function getRecentNewPages(
  config: WikipediaClientConfig,
  namespace: Namespace = Namespace.Main,
  limit: number = 50,
): Promise<RecentChange[]> {
  return getRecentChanges(config, {
    namespace,
    type: 'new',
    limit,
  });
}

/** Get recent page deletions */
export async function getRecentDeletions(
  config: WikipediaClientConfig,
  limit: number = 50,
): Promise<LogEvent[]> {
  return getLogEvents(config, {
    type: 'delete',
    limit,
  });
}

/** Get recent page moves */
export async function getRecentMoves(
  config: WikipediaClientConfig,
  limit: number = 50,
): Promise<LogEvent[]> {
  return getLogEvents(config, {
    type: 'move',
    limit,
  });
}

/** Get recent blocks */
export async function getRecentBlocks(
  config: WikipediaClientConfig,
  limit: number = 50,
): Promise<LogEvent[]> {
  return getLogEvents(config, {
    type: 'block',
    limit,
  });
}

/** Get recent protections */
export async function getRecentProtections(
  config: WikipediaClientConfig,
  limit: number = 50,
): Promise<LogEvent[]> {
  return getLogEvents(config, {
    type: 'protect',
    limit,
  });
}

/** Get recent uploads */
export async function getRecentUploads(
  config: WikipediaClientConfig,
  limit: number = 50,
): Promise<LogEvent[]> {
  return getLogEvents(config, {
    type: 'upload',
    limit,
  });
}

/** Get recent user registrations */
export async function getRecentRegistrations(
  config: WikipediaClientConfig,
  limit: number = 50,
): Promise<LogEvent[]> {
  return getLogEvents(config, {
    type: 'newusers',
    limit,
  });
}

/** Get changes to a specific page */
export async function getPageRecentChanges(
  config: WikipediaClientConfig,
  title: string,
  limit: number = 50,
): Promise<RecentChange[]> {
  return getRecentChanges(config, {
    title,
    limit,
  });
}

/** Get recent bot edits */
export async function getRecentBotEdits(
  config: WikipediaClientConfig,
  limit: number = 50,
): Promise<RecentChange[]> {
  return getRecentChanges(config, {
    type: 'edit',
    limit,
    show: ['bot'],
  });
}

/** Get patrol log */
export async function getPatrolLog(
  config: WikipediaClientConfig,
  limit: number = 50,
): Promise<LogEvent[]> {
  return getLogEvents(config, {
    type: 'patrol',
    limit,
  });
}

/** Watch recent changes for a specific pattern */
export async function* watchRecentChanges(
  config: WikipediaClientConfig,
  params: RecentChangesParams & { pollIntervalMs?: number } = {},
): AsyncGenerator<RecentChange, void, unknown> {
  const pollInterval = params.pollIntervalMs || 30000;
  let lastTimestamp: WikiTimestamp | undefined = params.start;

  while (true) {
    const changes = await getRecentChanges(config, {
      ...params,
      start: lastTimestamp,
      dir: 'newer',
      limit: 50,
    });

    for (const change of changes) {
      yield change;
      lastTimestamp = change.timestamp;
    }

    await new Promise((resolve) => setTimeout(resolve, pollInterval));
  }
}
