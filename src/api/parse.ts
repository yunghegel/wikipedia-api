/**
 * Parse-related API functions
 */

import type { WikipediaClientConfig } from '../utils/request';
import { makeRequest } from '../utils/request';
import type {
  ApiResponse,
  ParseResult,
  ParseParams,
  WikipediaStructuredContent,
  ParsedSection,
  ExtractResult,
  ExtractsParams,
  PageExtract,
  PageIdentifier,
  ContentBlock,
  StructuredSection,
} from '../types';

/** Parse response */
interface ParseResponse {
  parse: ParseResult;
}

/**
 * Fetches and returns a structured representation of a Wikipedia page.
 * This includes headings, paragraphs, and other content blocks.
 */
export async function getStructuredContent(
  config: WikipediaClientConfig,
  title: string,
): Promise<WikipediaStructuredContent> {
  const result = await parsePage(config, title, {
    prop: ['text', 'sections', 'displaytitle'],
    disableeditsection: true,
  });

  const html = result.text || '';
  const sections = result.sections || [];
  
  // Basic implementation of structuring the content
  // In a real-world scenario, we would use a proper HTML parser here.
  // For this wrapper, we'll provide a simplified structure based on sections.
  
  const structured: WikipediaStructuredContent = {
    title: result.displaytitle || result.title,
    pageid: result.pageid,
    intro: [],
    sections: [],
    citations: [],
  };

  // We can use a simple regex-based approach or DOM-like approach if we had a library.
  // Since we want to provide a structured view, let's at least separate the text into paragraphs.
  
  // Extracting paragraphs from the HTML (simplified)
  const extractParagraphs = (contentHtml: string): ContentBlock[] => {
    const pMatches = contentHtml.match(/<p>([\s\S]*?)<\/p>/g) || [];
    return pMatches.map(p => ({
      type: 'paragraph' as const,
      text: p.replace(/<[^>]*>/g, '').trim(),
      html: p,
    })).filter(p => p.text.length > 0);
  };

  // The intro is everything before the first section
  const firstSectionStart = html.indexOf('<h');
  const introHtml = firstSectionStart !== -1 ? html.substring(0, firstSectionStart) : html;
  structured.intro = extractParagraphs(introHtml);

  // Map sections
  const sectionMap = new Map<string, StructuredSection>();
  
  sections.forEach((s, index) => {
    // Find section content in HTML
    // This is tricky without a real HTML parser, but we can approximate
    // by looking for the current heading and the next heading.
    const currentHeadingId = s.anchor;
    const nextSection = sections[index + 1];
    
    let sectionContentHtml = '';
    const sectionStart = html.indexOf(`id="${currentHeadingId}"`);
    if (sectionStart !== -1) {
      const startPos = html.indexOf('>', sectionStart) + 1;
      let endPos = html.length;
      if (nextSection) {
        const nextStart = html.indexOf(`id="${nextSection.anchor}"`);
        if (nextStart !== -1) {
          endPos = html.lastIndexOf('<h', nextStart);
        }
      }
      sectionContentHtml = html.substring(startPos, endPos);
    }

    const structuredSection: StructuredSection = {
      title: s.line,
      level: parseInt(s.level, 10),
      id: s.anchor,
      blocks: extractParagraphs(sectionContentHtml),
      subsections: [],
    };
    
    sectionMap.set(s.index, structuredSection);
    
    // Nesting logic (simplified)
    // Wikipedia sections are often flat in the API response but have 'toclevel'
    // We can use 'number' (like "1", "1.1", "1.2") to determine hierarchy
    if (s.number.includes('.')) {
      const lastDot = s.number.lastIndexOf('.');
      const parentNumber = s.number.substring(0, lastDot);
      const parent = sections.find(ps => ps.number === parentNumber);
      if (parent && sectionMap.has(parent.index)) {
        sectionMap.get(parent.index)!.subsections.push(structuredSection);
      } else {
        structured.sections.push(structuredSection);
      }
    } else {
      structured.sections.push(structuredSection);
    }
  });

  // Extract citations
  const citationMatches = html.match(/<li id="cite_note-([\s\S]*?)">([\s\S]*?)<\/li>/g) || [];
  structured.citations = citationMatches.map(c => ({
    type: 'citation' as const,
    text: c.replace(/<[^>]*>/g, '').trim(),
    html: c,
    metadata: { id: c.match(/id="([^"]*)"/)?.[1] }
  }));

  return structured;
}

/** Parse a page by title */
export async function parsePage(
  config: WikipediaClientConfig,
  title: string,
  params: Omit<ParseParams, 'title' | 'pageid' | 'text' | 'revid'> = {},
): Promise<ParseResult> {
  const prop =
    params.prop?.join('|') ||
    'text|langlinks|categories|links|templates|images|externallinks|sections|displaytitle|iwlinks|properties';

  const response = await makeRequest<ParseResponse>(config, {
    action: 'parse',
    page: title,
    prop,
    section: params.section,
    sectiontitle: params.sectiontitle,
    wrapoutputclass: params.wrapoutputclass,
    disabletoc: params.disabletoc,
    disablelimitreport: params.disablelimitreport,
    disableeditsection: params.disableeditsection,
    disablestylededuplication: params.disablestylededuplication,
    preview: params.preview,
    sectionpreview: params.sectionpreview,
    redirects: true,
  });

  return response.parse!;
}

/** Parse a specific revision */
export async function parseRevision(
  config: WikipediaClientConfig,
  revId: number,
  params: Omit<ParseParams, 'title' | 'pageid' | 'text' | 'revid'> = {},
): Promise<ParseResult> {
  const prop =
    params.prop?.join('|') ||
    'text|langlinks|categories|links|templates|images|externallinks|sections|displaytitle|iwlinks|properties';

  const response = await makeRequest<ParseResponse>(config, {
    action: 'parse',
    oldid: revId,
    prop,
    section: params.section,
    disabletoc: params.disabletoc,
    disablelimitreport: params.disablelimitreport,
    disableeditsection: params.disableeditsection,
  });

  return response.parse!;
}

/** Parse wikitext */
export async function parseWikitext(
  config: WikipediaClientConfig,
  wikitext: string,
  params: Omit<ParseParams, 'pageid' | 'text' | 'revid'> = {},
): Promise<ParseResult> {
  const prop =
    params.prop?.join('|') ||
    'text|langlinks|categories|links|templates|images|externallinks|sections|displaytitle|iwlinks|properties';

  const response = await makeRequest<ParseResponse>(config, {
    action: 'parse',
    text: wikitext,
    title: params.title || 'API',
    contentmodel: params.contentmodel || 'wikitext',
    contentformat: params.contentformat,
    prop,
    preview: params.preview,
    sectionpreview: params.sectionpreview,
    disabletoc: params.disabletoc,
    disablelimitreport: params.disablelimitreport,
    disableeditsection: params.disableeditsection,
  });

  return response.parse!;
}

/** Get parsed HTML for a page */
export async function getPageHtml(
  config: WikipediaClientConfig,
  title: string,
): Promise<string> {
  const result = await parsePage(config, title, {
    prop: ['text'],
    disableeditsection: true,
    disabletoc: false,
  });

  return result.text || '';
}

/** Get table of contents for a page */
export async function getTableOfContents(
  config: WikipediaClientConfig,
  title: string,
): Promise<ParsedSection[]> {
  const result = await parsePage(config, title, {
    prop: ['sections'],
  });

  return result.sections || [];
}

/** Get a specific section's HTML */
export async function getSectionHtml(
  config: WikipediaClientConfig,
  title: string,
  sectionIndex: number,
): Promise<string> {
  const result = await parsePage(config, title, {
    prop: ['text'],
    section: sectionIndex,
    disableeditsection: true,
  });

  return result.text || '';
}

/** Get wikitext of a page */
export async function getWikitext(
  config: WikipediaClientConfig,
  title: string,
): Promise<string> {
  const result = await parsePage(config, title, {
    prop: ['wikitext'],
  });

  return result.wikitext || '';
}

/** Get wikitext of a specific section */
export async function getSectionWikitext(
  config: WikipediaClientConfig,
  title: string,
  sectionIndex: number,
): Promise<string> {
  const result = await parsePage(config, title, {
    prop: ['wikitext'],
    section: sectionIndex,
  });

  return result.wikitext || '';
}

/** Query response with extracts */
interface ExtractsQueryResponse {
  pages?: Array<PageIdentifier & { extract?: string }>;
}

/** Get plain text extracts for pages */
export async function getExtracts(
  config: WikipediaClientConfig,
  titles: string | string[],
  params: ExtractsParams = {},
): Promise<ExtractResult[]> {
  const response = await makeRequest<ApiResponse<ExtractsQueryResponse>>(config, {
    action: 'query',
    titles: Array.isArray(titles) ? titles.join('|') : titles,
    prop: 'extracts',
    exchars: params.exchars,
    exsentences: params.exsentences,
    exlimit: params.exlimit || 'max',
    exintro: params.exintro ?? true,
    explaintext: params.explaintext ?? true,
    exsectionformat: params.exsectionformat,
    redirects: true,
  });

  return (response.query?.pages || []) as ExtractResult[];
}

/** Get introduction text for a page */
export async function getIntroduction(
  config: WikipediaClientConfig,
  title: string,
  asPlainText: boolean = true,
): Promise<string> {
  const extracts = await getExtracts(config, title, {
    exintro: true,
    explaintext: asPlainText,
    exlimit: 1,
  });

  return extracts[0]?.extract || '';
}

/** Get page summary with thumbnail */
export async function getPageSummary(
  config: WikipediaClientConfig,
  title: string,
): Promise<PageExtract | null> {
  interface SummaryQueryResponse {
    pages?: PageExtract[];
  }

  const response = await makeRequest<ApiResponse<SummaryQueryResponse>>(config, {
    action: 'query',
    titles: title,
    prop: 'extracts|pageimages|pageterms',
    exintro: true,
    explaintext: true,
    exlimit: 1,
    piprop: 'thumbnail|original',
    pithumbsize: 300,
    pilicense: 'any',
    redirects: true,
  });

  const page = response.query?.pages?.[0];
  if (!page || (page as { missing?: boolean }).missing) {
    return null;
  }

  return page;
}

/** Convert wikitext to HTML */
export async function wikitextToHtml(
  config: WikipediaClientConfig,
  wikitext: string,
  contextTitle?: string,
): Promise<string> {
  const result = await parseWikitext(config, wikitext, {
    title: contextTitle,
    prop: ['text'],
    disabletoc: true,
    disableeditsection: true,
  });

  return result.text || '';
}

/** Expand templates in wikitext */
export async function expandTemplates(
  config: WikipediaClientConfig,
  wikitext: string,
  title?: string,
): Promise<string> {
  interface ExpandResponse {
    expandtemplates: {
      wikitext: string;
    };
  }

  const response = await makeRequest<ExpandResponse>(config, {
    action: 'expandtemplates',
    text: wikitext,
    title: title || 'API',
    prop: 'wikitext',
  });

  return response.expandtemplates.wikitext;
}

/** Get parse tree (for advanced wikitext analysis) */
export async function getParseTree(
  config: WikipediaClientConfig,
  title: string,
): Promise<string> {
  const result = await parsePage(config, title, {
    prop: ['parsetree'],
  });

  return result.parsetree || '';
}

/** Get limit report data (template usage stats) */
export async function getLimitReport(
  config: WikipediaClientConfig,
  title: string,
): Promise<ParseResult['limitreportdata']> {
  const result = await parsePage(config, title, {
    prop: ['limitreportdata'],
  });

  return result.limitreportdata || [];
}
