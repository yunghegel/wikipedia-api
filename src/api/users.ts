/**
 * User-related API functions
 */

import type { WikipediaClientConfig } from '../utils/request';
import { makeRequest, paginatedRequest, collectPaginated } from '../utils/request';
import type {
  ApiResponse,
  UserContribution,
  UserContribsParams,
  UserListEntry,
  UsersParams,
  AllUsersParams,
  BlockEntry,
  BlocksParams,
  CurrentUserInfo,
  UserInfoParams,
  Namespace,
  WikiTimestamp,
} from '../types';

/** Query response with users */
interface UsersQueryResponse {
  users?: UserListEntry[];
  usercontribs?: UserContribution[];
  allusers?: UserListEntry[];
  blocks?: BlockEntry[];
  userinfo?: CurrentUserInfo;
}

/** Get information about users */
export async function getUsers(
  config: WikipediaClientConfig,
  users: string | string[],
  params: Omit<UsersParams, 'users'> = {},
): Promise<UserListEntry[]> {
  const response = await makeRequest<ApiResponse<UsersQueryResponse>>(config, {
    action: 'query',
    list: 'users',
    ususers: Array.isArray(users) ? users.join('|') : users,
    usprop:
      params.prop?.join('|') ||
      'blockinfo|groups|editcount|registration|emailable|gender',
  });

  return response.query?.users || [];
}

/** Get user information by username */
export async function getUser(
  config: WikipediaClientConfig,
  username: string,
): Promise<UserListEntry | null> {
  const users = await getUsers(config, username);
  const user = users[0];

  if (!user || (user as { missing?: boolean }).missing) {
    return null;
  }

  return user;
}

/** Get user contributions */
export async function getUserContributions(
  config: WikipediaClientConfig,
  user: string,
  params: Omit<UserContribsParams, 'user'> = {},
): Promise<UserContribution[]> {
  const response = await makeRequest<ApiResponse<UsersQueryResponse>>(config, {
    action: 'query',
    list: 'usercontribs',
    ucuser: user,
    ucprop:
      params.prop?.join('|') ||
      'ids|title|timestamp|comment|size|sizediff|flags|tags',
    ucnamespace: Array.isArray(params.namespace)
      ? params.namespace.join('|')
      : params.namespace,
    ucshow: params.show?.join('|'),
    uclimit: params.limit || 50,
    ucstart: params.start,
    ucend: params.end,
    ucdir: params.dir,
    uctag: params.tag,
  });

  return response.query?.usercontribs || [];
}

/** Iterate through user contributions (paginated) */
export function listUserContributions(
  config: WikipediaClientConfig,
  user: string,
  params: Omit<UserContribsParams, 'user'> = {},
): AsyncGenerator<UserContribution, void, unknown> {
  return paginatedRequest<UsersQueryResponse, UserContribution>(
    config,
    {
      action: 'query',
      list: 'usercontribs',
      ucuser: user,
      ucprop:
        params.prop?.join('|') ||
        'ids|title|timestamp|comment|size|sizediff|flags|tags',
      ucnamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      ucshow: params.show?.join('|'),
      uclimit: params.limit || 'max',
      ucstart: params.start,
      ucend: params.end,
      ucdir: params.dir || 'older',
      uctag: params.tag,
    },
    (response) => response.usercontribs || [],
  );
}

/** Get all user contributions (collected) */
export async function getAllUserContributions(
  config: WikipediaClientConfig,
  user: string,
  params: Omit<UserContribsParams, 'user'> = {},
  maxContribs?: number,
): Promise<UserContribution[]> {
  return collectPaginated<UsersQueryResponse, UserContribution>(
    config,
    {
      action: 'query',
      list: 'usercontribs',
      ucuser: user,
      ucprop:
        params.prop?.join('|') ||
        'ids|title|timestamp|comment|size|sizediff|flags|tags',
      ucnamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      ucshow: params.show?.join('|'),
      uclimit: params.limit || 'max',
      ucdir: params.dir || 'older',
    },
    (response) => response.usercontribs || [],
    maxContribs,
  );
}

/** Get user edit count */
export async function getUserEditCount(
  config: WikipediaClientConfig,
  username: string,
): Promise<number> {
  const user = await getUser(config, username);
  return user?.editcount || 0;
}

/** List all users */
export function listAllUsers(
  config: WikipediaClientConfig,
  params: AllUsersParams = {},
): AsyncGenerator<UserListEntry, void, unknown> {
  return paginatedRequest<UsersQueryResponse, UserListEntry>(
    config,
    {
      action: 'query',
      list: 'allusers',
      aufrom: params.from,
      auto: params.to,
      auprefix: params.prefix,
      audir: params.dir,
      augroup: Array.isArray(params.group) ? params.group.join('|') : params.group,
      auexcludegroup: Array.isArray(params.excludegroup)
        ? params.excludegroup.join('|')
        : params.excludegroup,
      aurights: Array.isArray(params.rights) ? params.rights.join('|') : params.rights,
      auprop: params.prop?.join('|') || 'blockinfo|groups|editcount|registration',
      aulimit: params.limit || 'max',
      auwitheditsonly: params.witheditsonly,
      auactiveusers: params.activeusers,
    },
    (response) => response.allusers || [],
  );
}

/** Get all users (collected) */
export async function getAllUsers(
  config: WikipediaClientConfig,
  params: AllUsersParams = {},
  maxUsers?: number,
): Promise<UserListEntry[]> {
  return collectPaginated<UsersQueryResponse, UserListEntry>(
    config,
    {
      action: 'query',
      list: 'allusers',
      aufrom: params.from,
      auto: params.to,
      auprefix: params.prefix,
      audir: params.dir,
      augroup: Array.isArray(params.group) ? params.group.join('|') : params.group,
      auprop: params.prop?.join('|') || 'blockinfo|groups|editcount|registration',
      aulimit: params.limit || 'max',
      auwitheditsonly: params.witheditsonly,
      auactiveusers: params.activeusers,
    },
    (response) => response.allusers || [],
    maxUsers,
  );
}

/** Get blocked users */
export function listBlocks(
  config: WikipediaClientConfig,
  params: BlocksParams = {},
): AsyncGenerator<BlockEntry, void, unknown> {
  return paginatedRequest<UsersQueryResponse, BlockEntry>(
    config,
    {
      action: 'query',
      list: 'blocks',
      bkstart: params.start,
      bkend: params.end,
      bkdir: params.dir,
      bkids: Array.isArray(params.ids) ? params.ids.join('|') : params.ids,
      bkusers: Array.isArray(params.users) ? params.users.join('|') : params.users,
      bkip: params.ip,
      bklimit: params.limit || 'max',
      bkprop: params.prop?.join('|') || 'id|user|by|timestamp|expiry|reason|flags',
      bkshow: params.show?.join('|'),
    },
    (response) => response.blocks || [],
  );
}

/** Get all blocks (collected) */
export async function getBlocks(
  config: WikipediaClientConfig,
  params: BlocksParams = {},
  maxBlocks?: number,
): Promise<BlockEntry[]> {
  return collectPaginated<UsersQueryResponse, BlockEntry>(
    config,
    {
      action: 'query',
      list: 'blocks',
      bkstart: params.start,
      bkend: params.end,
      bkdir: params.dir,
      bkids: Array.isArray(params.ids) ? params.ids.join('|') : params.ids,
      bkusers: Array.isArray(params.users) ? params.users.join('|') : params.users,
      bkip: params.ip,
      bklimit: params.limit || 'max',
      bkprop: params.prop?.join('|') || 'id|user|by|timestamp|expiry|reason|flags',
      bkshow: params.show?.join('|'),
    },
    (response) => response.blocks || [],
    maxBlocks,
  );
}

/** Check if a user is blocked */
export async function isUserBlocked(
  config: WikipediaClientConfig,
  username: string,
): Promise<boolean> {
  const user = await getUser(config, username);
  return user?.blockid !== undefined;
}

/** Get user's groups */
export async function getUserGroups(
  config: WikipediaClientConfig,
  username: string,
): Promise<string[]> {
  const user = await getUser(config, username);
  return user?.groups || [];
}

/** Check if user is in a specific group */
export async function isUserInGroup(
  config: WikipediaClientConfig,
  username: string,
  group: string,
): Promise<boolean> {
  const groups = await getUserGroups(config, username);
  return groups.includes(group);
}

/** Get recent edits by a user */
export async function getRecentUserEdits(
  config: WikipediaClientConfig,
  username: string,
  limit: number = 50,
): Promise<UserContribution[]> {
  return getUserContributions(config, username, {
    limit,
    dir: 'older',
    prop: ['ids', 'title', 'timestamp', 'comment', 'size', 'sizediff', 'tags'],
  });
}

/** Get user's first edit */
export async function getUserFirstEdit(
  config: WikipediaClientConfig,
  username: string,
): Promise<UserContribution | null> {
  const contribs = await getUserContributions(config, username, {
    limit: 1,
    dir: 'newer',
  });

  return contribs[0] || null;
}

/** Get users who edited a page */
export async function getPageEditors(
  config: WikipediaClientConfig,
  title: string,
  maxEditors?: number,
): Promise<string[]> {
  const { getContributors } = await import('./revisions');
  const contributors = await getContributors(config, title, maxEditors);
  return contributors.map((c) => c.name);
}
