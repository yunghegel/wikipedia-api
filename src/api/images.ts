/**
 * Image/file-related API functions
 */

import type { WikipediaClientConfig } from '../utils/request';
import { makeRequest, paginatedRequest, collectPaginated } from '../utils/request';
import type {
  ApiResponse,
  PageImage,
  ImageInfo,
  ImageWithInfo,
  FileUsage,
  DuplicateFile,
  ImagesParams,
  ImageInfoParams,
  FileUsageParams,
  AllImagesParams,
  PageIdentifier,
  Namespace,
} from '../types';

/** Query response with images */
interface ImagesQueryResponse {
  pages?: Array<
    PageIdentifier & {
      images?: PageImage[];
      imageinfo?: ImageInfo[];
      fileusage?: FileUsage[];
      duplicatefiles?: DuplicateFile[];
    }
  >;
}

/** Get images/files used on a page */
export async function getPageImages(
  config: WikipediaClientConfig,
  title: string,
  params: ImagesParams = {},
): Promise<PageImage[]> {
  const response = await makeRequest<ApiResponse<ImagesQueryResponse>>(config, {
    action: 'query',
    titles: title,
    prop: 'images',
    imlimit: params.limit || 'max',
    imimages: params.images?.join('|'),
    imdir: params.dir,
  });

  const page = response.query?.pages?.[0];
  return page?.images || [];
}

/** List all images on a page (paginated) */
export function listPageImages(
  config: WikipediaClientConfig,
  title: string,
  params: ImagesParams = {},
): AsyncGenerator<PageImage, void, unknown> {
  return paginatedRequest<ImagesQueryResponse, PageImage>(
    config,
    {
      action: 'query',
      titles: title,
      prop: 'images',
      imlimit: params.limit || 'max',
      imimages: params.images?.join('|'),
      imdir: params.dir,
    },
    (response) => response.pages?.[0]?.images || [],
  );
}

/** Get detailed image info */
export async function getImageInfo(
  config: WikipediaClientConfig,
  filename: string,
  params: ImageInfoParams = {},
): Promise<ImageInfo | null> {
  // Ensure "File:" prefix
  const title = filename.startsWith('File:') ? filename : `File:${filename}`;

  const iiprop =
    params.prop?.join('|') ||
    'timestamp|user|size|url|mime|mediatype|sha1|extmetadata';

  const response = await makeRequest<ApiResponse<ImagesQueryResponse>>(config, {
    action: 'query',
    titles: title,
    prop: 'imageinfo',
    iiprop,
    iilimit: params.limit || 1,
    iistart: params.start,
    iiend: params.end,
    iiurlwidth: params.urlwidth,
    iiurlheight: params.urlheight,
    iimetadataversion: params.metadataversion,
    iiextmetadatalanguage: params.extmetadatalanguage,
    iiextmetadatamultilang: params.extmetadatamultilang,
    iiextmetadatafilter: params.extmetadatafilter?.join('|'),
    iiurlparam: params.urlparam,
    iibadfilecontexttitle: params.badfilecontexttitle,
    iilocalonly: params.localonly,
  });

  const page = response.query?.pages?.[0];
  return page?.imageinfo?.[0] || null;
}

/** Get image info for multiple files */
export async function getImageInfoBatch(
  config: WikipediaClientConfig,
  filenames: string[],
  params: ImageInfoParams = {},
): Promise<Map<string, ImageInfo>> {
  const titles = filenames.map((f) =>
    f.startsWith('File:') ? f : `File:${f}`,
  );

  const iiprop =
    params.prop?.join('|') ||
    'timestamp|user|size|url|mime|mediatype|sha1|extmetadata';

  const response = await makeRequest<ApiResponse<ImagesQueryResponse>>(config, {
    action: 'query',
    titles: titles.join('|'),
    prop: 'imageinfo',
    iiprop,
    iilimit: params.limit || 1,
    iiurlwidth: params.urlwidth,
    iiurlheight: params.urlheight,
  });

  const result = new Map<string, ImageInfo>();

  for (const page of response.query?.pages || []) {
    if (page.imageinfo?.[0]) {
      result.set(page.title, page.imageinfo[0]);
    }
  }

  return result;
}

/** Get thumbnail URL for an image */
export async function getThumbnailUrl(
  config: WikipediaClientConfig,
  filename: string,
  width: number,
  height?: number,
): Promise<string | null> {
  const info = await getImageInfo(config, filename, {
    prop: ['url'],
    urlwidth: width,
    urlheight: height,
  });

  return info?.thumburl || info?.url || null;
}

/** Get pages using a file */
export async function getFileUsage(
  config: WikipediaClientConfig,
  filename: string,
  params: FileUsageParams = {},
): Promise<FileUsage[]> {
  const title = filename.startsWith('File:') ? filename : `File:${filename}`;

  const response = await makeRequest<ApiResponse<ImagesQueryResponse>>(config, {
    action: 'query',
    titles: title,
    prop: 'fileusage',
    fuprop: params.prop?.join('|') || 'pageid|title|redirect',
    funamespace: Array.isArray(params.namespace)
      ? params.namespace.join('|')
      : params.namespace,
    fushow: params.show?.join('|'),
    fulimit: params.limit || 'max',
  });

  const page = response.query?.pages?.[0];
  return page?.fileusage || [];
}

/** List all pages using a file (paginated) */
export function listFileUsage(
  config: WikipediaClientConfig,
  filename: string,
  params: FileUsageParams = {},
): AsyncGenerator<FileUsage, void, unknown> {
  const title = filename.startsWith('File:') ? filename : `File:${filename}`;

  return paginatedRequest<ImagesQueryResponse, FileUsage>(
    config,
    {
      action: 'query',
      titles: title,
      prop: 'fileusage',
      fuprop: params.prop?.join('|') || 'pageid|title|redirect',
      funamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      fushow: params.show?.join('|'),
      fulimit: params.limit || 'max',
    },
    (response) => response.pages?.[0]?.fileusage || [],
  );
}

/** Get duplicate files */
export async function getDuplicateFiles(
  config: WikipediaClientConfig,
  filename: string,
): Promise<DuplicateFile[]> {
  const title = filename.startsWith('File:') ? filename : `File:${filename}`;

  const response = await makeRequest<ApiResponse<ImagesQueryResponse>>(config, {
    action: 'query',
    titles: title,
    prop: 'duplicatefiles',
    dflimit: 'max',
  });

  const page = response.query?.pages?.[0];
  return page?.duplicatefiles || [];
}

/** List all images on the wiki */
export function listAllImages(
  config: WikipediaClientConfig,
  params: AllImagesParams = {},
): AsyncGenerator<ImageWithInfo, void, unknown> {
  interface AllImagesResponse {
    allimages?: ImageWithInfo[];
  }

  const aiprop =
    params.prop?.join('|') || 'timestamp|user|size|url|mime|mediatype';

  return paginatedRequest<AllImagesResponse, ImageWithInfo>(
    config,
    {
      action: 'query',
      list: 'allimages',
      aisort: params.sort,
      aidir: params.dir,
      aifrom: params.from,
      aito: params.to,
      aistart: params.start,
      aiend: params.end,
      aiprefix: params.prefix,
      aiminsize: params.minsize,
      aimaxsize: params.maxsize,
      aisha1: params.sha1,
      aisha1base36: params.sha1base36,
      aiuser: params.user,
      aifilterbots: params.filterbots,
      aimime: params.mime,
      ailimit: params.limit || 'max',
      aiprop,
    },
    (response) => response.allimages || [],
  );
}

/** Get all images (collected) */
export async function getAllImages(
  config: WikipediaClientConfig,
  params: AllImagesParams = {},
  maxImages?: number,
): Promise<ImageWithInfo[]> {
  interface AllImagesResponse {
    allimages?: ImageWithInfo[];
  }

  const aiprop =
    params.prop?.join('|') || 'timestamp|user|size|url|mime|mediatype';

  return collectPaginated<AllImagesResponse, ImageWithInfo>(
    config,
    {
      action: 'query',
      list: 'allimages',
      aisort: params.sort,
      aidir: params.dir,
      aifrom: params.from,
      aito: params.to,
      aiprefix: params.prefix,
      aiminsize: params.minsize,
      aimaxsize: params.maxsize,
      aiuser: params.user,
      aimime: params.mime,
      ailimit: params.limit || 'max',
      aiprop,
    },
    (response) => response.allimages || [],
    maxImages,
  );
}

/** List pages using an image */
export function listImageUsage(
  config: WikipediaClientConfig,
  filename: string,
  params: {
    namespace?: Namespace | Namespace[];
    filterredir?: 'all' | 'nonredirects' | 'redirects';
    limit?: number;
  } = {},
): AsyncGenerator<PageIdentifier & { redirect?: boolean }, void, unknown> {
  interface ImageUsageResponse {
    imageusage?: Array<PageIdentifier & { redirect?: boolean }>;
  }

  const title = filename.startsWith('File:') ? filename : `File:${filename}`;

  return paginatedRequest<ImageUsageResponse, PageIdentifier & { redirect?: boolean }>(
    config,
    {
      action: 'query',
      list: 'imageusage',
      iutitle: title,
      iunamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      iufilterredir: params.filterredir,
      iulimit: params.limit || 'max',
    },
    (response) => response.imageusage || [],
  );
}

/** Get pages using an image (collected) */
export async function getImageUsage(
  config: WikipediaClientConfig,
  filename: string,
  params: {
    namespace?: Namespace | Namespace[];
    filterredir?: 'all' | 'nonredirects' | 'redirects';
    limit?: number;
  } = {},
  maxPages?: number,
): Promise<Array<PageIdentifier & { redirect?: boolean }>> {
  interface ImageUsageResponse {
    imageusage?: Array<PageIdentifier & { redirect?: boolean }>;
  }

  const title = filename.startsWith('File:') ? filename : `File:${filename}`;

  return collectPaginated<ImageUsageResponse, PageIdentifier & { redirect?: boolean }>(
    config,
    {
      action: 'query',
      list: 'imageusage',
      iutitle: title,
      iunamespace: Array.isArray(params.namespace)
        ? params.namespace.join('|')
        : params.namespace,
      iufilterredir: params.filterredir,
      iulimit: params.limit || 'max',
    },
    (response) => response.imageusage || [],
    maxPages,
  );
}
