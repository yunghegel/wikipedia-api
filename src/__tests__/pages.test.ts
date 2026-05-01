/**
 * Tests for pages API
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getPageInfo,
  getPageInfoByIds,
  pagesExist,
  getPage,
  getPageSummaries,
  getRandomPages,
} from '../api';
import {
  pageInfoResponse,
  missingPageResponse,
  fullPageResponse,
  randomPagesResponse,
} from './fixtures/wikipedia-responses';

describe('pages API', () => {
  const mockConfig = {
    userAgent: 'TestBot/1.0',
    language: 'en',
  };

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('getPageInfo', () => {
    it('returns page info for existing page', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(pageInfoResponse),
      });

      const result = await getPageInfo(
        { ...mockConfig, fetch: mockFetch },
        'Albert Einstein'
      );

      expect(result).toHaveLength(1);
      expect(result[0].pageid).toBe(736);
      expect(result[0].title).toBe('Albert Einstein');
      expect(result[0].ns).toBe(0);
    });

    it('handles multiple titles', async () => {
      const multiPageResponse = {
        batchcomplete: true,
        query: {
          pages: [
            { pageid: 736, ns: 0, title: 'Albert Einstein', contentmodel: 'wikitext' },
            { pageid: 21234, ns: 0, title: 'Isaac Newton', contentmodel: 'wikitext' },
          ],
        },
      };

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(multiPageResponse),
      });

      const result = await getPageInfo(
        { ...mockConfig, fetch: mockFetch },
        ['Albert Einstein', 'Isaac Newton']
      );

      expect(result).toHaveLength(2);
    });

    it('includes protection information', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(pageInfoResponse),
      });

      const result = await getPageInfo(
        { ...mockConfig, fetch: mockFetch },
        'Albert Einstein'
      );

      expect(result[0].protection).toBeDefined();
      expect(result[0].protection).toHaveLength(2);
      expect(result[0].protection[0].type).toBe('edit');
      expect(result[0].protection[0].level).toBe('autoconfirmed');
    });

    it('includes URL information', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(pageInfoResponse),
      });

      const result = await getPageInfo(
        { ...mockConfig, fetch: mockFetch },
        'Albert Einstein'
      );

      expect(result[0].fullurl).toBe('https://en.wikipedia.org/wiki/Albert_Einstein');
      expect(result[0].editurl).toContain('action=edit');
    });
  });

  describe('getPageInfoByIds', () => {
    it('returns page info for page ID', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(pageInfoResponse),
      });

      const result = await getPageInfoByIds(
        { ...mockConfig, fetch: mockFetch },
        736
      );

      expect(result).toHaveLength(1);
      expect(result[0].pageid).toBe(736);
    });

    it('handles array of page IDs', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          query: {
            pages: [
              { pageid: 736, ns: 0, title: 'Albert Einstein' },
              { pageid: 21234, ns: 0, title: 'Isaac Newton' },
            ],
          },
        }),
      });

      const result = await getPageInfoByIds(
        { ...mockConfig, fetch: mockFetch },
        [736, 21234]
      );

      expect(result).toHaveLength(2);
    });
  });

  describe('pagesExist', () => {
    it('returns true for existing pages', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(pageInfoResponse),
      });

      const result = await pagesExist(
        { ...mockConfig, fetch: mockFetch },
        ['Albert Einstein']
      );

      expect(result.get('Albert Einstein')).toBe(true);
    });

    it('returns false for missing pages', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(missingPageResponse),
      });

      const result = await pagesExist(
        { ...mockConfig, fetch: mockFetch },
        ['This Page Does Not Exist 12345']
      );

      expect(result.get('This Page Does Not Exist 12345')).toBe(false);
    });

    it('handles mix of existing and missing pages', async () => {
      const mixedResponse = {
        query: {
          pages: [
            { pageid: 736, ns: 0, title: 'Albert Einstein' },
            { ns: 0, title: 'Nonexistent Page', missing: true },
          ],
        },
      };

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mixedResponse),
      });

      const result = await pagesExist(
        { ...mockConfig, fetch: mockFetch },
        ['Albert Einstein', 'Nonexistent Page']
      );

      expect(result.get('Albert Einstein')).toBe(true);
      expect(result.get('Nonexistent Page')).toBe(false);
    });
  });

  describe('getPage', () => {
    it('returns null for missing page', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(missingPageResponse),
      });

      const result = await getPage(
        { ...mockConfig, fetch: mockFetch },
        'This Page Does Not Exist 12345'
      );

      expect(result).toBeNull();
    });

    it('returns page data for existing page', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(fullPageResponse),
      });

      const result = await getPage(
        { ...mockConfig, fetch: mockFetch },
        'Albert Einstein'
      );

      expect(result).not.toBeNull();
      expect(result!.pageid).toBe(736);
      expect(result!.title).toBe('Albert Einstein');
    });

    it('includes revisions when requested', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(fullPageResponse),
      });

      const result = await getPage(
        { ...mockConfig, fetch: mockFetch },
        'Albert Einstein',
        { revisions: true }
      );

      expect(result!.revisions).toBeDefined();
      expect(result!.revisions).toHaveLength(1);
    });

    it('includes categories when requested', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(fullPageResponse),
      });

      const result = await getPage(
        { ...mockConfig, fetch: mockFetch },
        'Albert Einstein',
        { categories: true }
      );

      expect(result!.categories).toBeDefined();
      expect(result!.categories!.length).toBeGreaterThan(0);
    });

    it('includes links when requested', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(fullPageResponse),
      });

      const result = await getPage(
        { ...mockConfig, fetch: mockFetch },
        'Albert Einstein',
        { links: true }
      );

      expect(result!.links).toBeDefined();
    });

    it('includes extracts when requested', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(fullPageResponse),
      });

      const result = await getPage(
        { ...mockConfig, fetch: mockFetch },
        'Albert Einstein',
        { extracts: true }
      );

      expect(result!.extract).toBeDefined();
      expect(result!.extract).toContain('Albert Einstein');
    });

    it('requests correct props based on options', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(fullPageResponse),
      });

      await getPage(
        { ...mockConfig, fetch: mockFetch },
        'Albert Einstein',
        {
          revisions: true,
          categories: true,
          links: true,
          images: true,
          templates: true,
          extlinks: true,
          langlinks: true,
          extracts: true,
          pageimages: true,
        }
      );

      const calledUrl = mockFetch.mock.calls[0][0];
      expect(calledUrl).toContain('revisions');
      expect(calledUrl).toContain('categories');
      expect(calledUrl).toContain('links');
      expect(calledUrl).toContain('images');
      expect(calledUrl).toContain('templates');
      expect(calledUrl).toContain('extlinks');
      expect(calledUrl).toContain('langlinks');
      expect(calledUrl).toContain('extracts');
      expect(calledUrl).toContain('pageimages');
    });
  });

  describe('getPageSummaries', () => {
    it('returns summaries for multiple pages', async () => {
      const summaryResponse = {
        query: {
          pages: [
            {
              pageid: 736,
              ns: 0,
              title: 'Albert Einstein',
              extract: 'Albert Einstein was a theoretical physicist.',
              thumbnail: { source: 'https://example.com/einstein.jpg', width: 200, height: 250 },
            },
            {
              pageid: 21234,
              ns: 0,
              title: 'Isaac Newton',
              extract: 'Isaac Newton was an English mathematician.',
            },
          ],
        },
      };

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(summaryResponse),
      });

      const result = await getPageSummaries(
        { ...mockConfig, fetch: mockFetch },
        ['Albert Einstein', 'Isaac Newton']
      );

      expect(result).toHaveLength(2);
      expect(result[0].extract).toContain('physicist');
      expect(result[1].extract).toContain('mathematician');
    });

    it('filters out missing pages', async () => {
      const mixedResponse = {
        query: {
          pages: [
            { pageid: 736, ns: 0, title: 'Albert Einstein', extract: 'Physicist' },
            { ns: 0, title: 'Missing Page', missing: true },
          ],
        },
      };

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mixedResponse),
      });

      const result = await getPageSummaries(
        { ...mockConfig, fetch: mockFetch },
        ['Albert Einstein', 'Missing Page']
      );

      expect(result).toHaveLength(1);
      expect(result[0].title).toBe('Albert Einstein');
    });
  });

  describe('getRandomPages', () => {
    it('returns random pages', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(randomPagesResponse),
      });

      const result = await getRandomPages(
        { ...mockConfig, fetch: mockFetch },
        { limit: 3 }
      );

      expect(result).toHaveLength(3);
      expect(result[0]).toHaveProperty('title');
      expect(result[0]).toHaveProperty('id');
    });

    it('respects namespace filter', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(randomPagesResponse),
      });

      await getRandomPages(
        { ...mockConfig, fetch: mockFetch },
        { namespace: 0, limit: 5 }
      );

      const calledUrl = mockFetch.mock.calls[0][0];
      expect(calledUrl).toContain('rnnamespace=0');
      expect(calledUrl).toContain('rnlimit=5');
    });
  });
});
