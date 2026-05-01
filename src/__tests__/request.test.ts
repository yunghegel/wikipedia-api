/**
 * Tests for request utilities
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  WikipediaApiError,
  WikipediaNetworkError,
  buildApiUrl,
  serializeParams,
  makeRequest,
  collectPaginated,
} from '../utils/request';
import { errorResponse, allPagesResponse } from './fixtures/wikipedia-responses';

describe('request utilities', () => {
  describe('buildApiUrl', () => {
    it('builds URL for English Wikipedia', () => {
      expect(buildApiUrl('en')).toBe('https://en.wikipedia.org/w/api.php');
    });

    it('builds URL for German Wikipedia', () => {
      expect(buildApiUrl('de')).toBe('https://de.wikipedia.org/w/api.php');
    });

    it('builds URL for French Wikipedia', () => {
      expect(buildApiUrl('fr')).toBe('https://fr.wikipedia.org/w/api.php');
    });

    it('builds URL for Japanese Wikipedia', () => {
      expect(buildApiUrl('ja')).toBe('https://ja.wikipedia.org/w/api.php');
    });
  });

  describe('serializeParams', () => {
    it('serializes string parameters', () => {
      const params = serializeParams({ action: 'query', titles: 'Albert Einstein' });
      expect(params.get('action')).toBe('query');
      expect(params.get('titles')).toBe('Albert Einstein');
    });

    it('serializes number parameters as strings', () => {
      const params = serializeParams({ pageid: 736, limit: 10 });
      expect(params.get('pageid')).toBe('736');
      expect(params.get('limit')).toBe('10');
    });

    it('serializes array parameters with pipe separator', () => {
      const params = serializeParams({ prop: ['info', 'revisions', 'categories'] });
      expect(params.get('prop')).toBe('info|revisions|categories');
    });

    it('serializes boolean true as "1"', () => {
      const params = serializeParams({ redirects: true });
      expect(params.get('redirects')).toBe('1');
    });

    it('omits boolean false parameters', () => {
      const params = serializeParams({ redirects: false });
      expect(params.has('redirects')).toBe(false);
    });

    it('omits undefined parameters', () => {
      const params = serializeParams({ action: 'query', titles: undefined });
      expect(params.has('action')).toBe(true);
      expect(params.has('titles')).toBe(false);
    });

    it('omits null parameters', () => {
      const params = serializeParams({ action: 'query', titles: null });
      expect(params.has('action')).toBe(true);
      expect(params.has('titles')).toBe(false);
    });

    it('handles empty arrays', () => {
      const params = serializeParams({ prop: [] });
      expect(params.get('prop')).toBe('');
    });

    it('handles mixed parameter types', () => {
      const params = serializeParams({
        action: 'query',
        pageids: 736,
        prop: ['info', 'revisions'],
        redirects: true,
        formatversion: 2,
      });
      expect(params.get('action')).toBe('query');
      expect(params.get('pageids')).toBe('736');
      expect(params.get('prop')).toBe('info|revisions');
      expect(params.get('redirects')).toBe('1');
      expect(params.get('formatversion')).toBe('2');
    });
  });

  describe('WikipediaApiError', () => {
    it('creates error with code and message', () => {
      const error = new WikipediaApiError('invalidtitle', 'Bad title');
      expect(error.code).toBe('invalidtitle');
      expect(error.message).toBe('Bad title');
      expect(error.name).toBe('WikipediaApiError');
    });

    it('includes docref when provided', () => {
      const error = new WikipediaApiError('invalidtitle', 'Bad title', 'https://docs.example.com');
      expect(error.docref).toBe('https://docs.example.com');
    });

    it('is instanceof Error', () => {
      const error = new WikipediaApiError('invalidtitle', 'Bad title');
      expect(error instanceof Error).toBe(true);
    });
  });

  describe('WikipediaNetworkError', () => {
    it('creates error with message', () => {
      const error = new WikipediaNetworkError('Connection failed');
      expect(error.message).toBe('Connection failed');
      expect(error.name).toBe('WikipediaNetworkError');
    });

    it('includes cause when provided', () => {
      const cause = new Error('Original error');
      const error = new WikipediaNetworkError('Connection failed', cause);
      expect(error.cause).toBe(cause);
    });

    it('is instanceof Error', () => {
      const error = new WikipediaNetworkError('Connection failed');
      expect(error instanceof Error).toBe(true);
    });
  });

  describe('makeRequest', () => {
    const mockConfig = {
      userAgent: 'TestBot/1.0',
      language: 'en',
    };

    beforeEach(() => {
      vi.resetAllMocks();
    });

    it('makes successful request and returns data', async () => {
      const mockResponse = { query: { pages: [] } };
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await makeRequest(
        { ...mockConfig, fetch: mockFetch },
        { action: 'query', titles: 'Test' }
      );

      expect(result).toEqual(mockResponse);
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('includes required parameters in request', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({}),
      });

      await makeRequest(
        { ...mockConfig, fetch: mockFetch },
        { action: 'query' }
      );

      const calledUrl = mockFetch.mock.calls[0][0];
      expect(calledUrl).toContain('format=json');
      expect(calledUrl).toContain('formatversion=2');
      expect(calledUrl).toContain('origin=*');
    });

    it('sets User-Agent header', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({}),
      });

      await makeRequest(
        { ...mockConfig, fetch: mockFetch },
        { action: 'query' }
      );

      const options = mockFetch.mock.calls[0][1];
      expect(options.headers['User-Agent']).toBe('TestBot/1.0');
    });

    it('throws WikipediaApiError on API error response', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(errorResponse),
      });

      await expect(
        makeRequest({ ...mockConfig, fetch: mockFetch }, { action: 'query' })
      ).rejects.toThrow(WikipediaApiError);
    });

    it('throws WikipediaApiError with correct details', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(errorResponse),
      });

      try {
        await makeRequest({ ...mockConfig, fetch: mockFetch }, { action: 'query' });
        expect.fail('Should have thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(WikipediaApiError);
        expect((error as WikipediaApiError).code).toBe('invalidtitle');
        expect((error as WikipediaApiError).message).toBe('Bad title "[[Invalid]]".');
      }
    });

    it('throws WikipediaNetworkError on HTTP error', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      });

      await expect(
        makeRequest({ ...mockConfig, fetch: mockFetch, maxRetries: 0 }, { action: 'query' })
      ).rejects.toThrow(WikipediaNetworkError);
    });

    it('retries on network failure', async () => {
      const mockFetch = vi.fn()
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ query: {} }),
        });

      const result = await makeRequest(
        { ...mockConfig, fetch: mockFetch, maxRetries: 1 },
        { action: 'query' }
      );

      expect(mockFetch).toHaveBeenCalledTimes(2);
      expect(result).toEqual({ query: {} });
    });

    it('does not retry on API errors', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(errorResponse),
      });

      await expect(
        makeRequest({ ...mockConfig, fetch: mockFetch, maxRetries: 3 }, { action: 'query' })
      ).rejects.toThrow(WikipediaApiError);

      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('uses custom API URL when provided', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({}),
      });

      await makeRequest(
        { ...mockConfig, fetch: mockFetch, apiUrl: 'https://custom.wiki/api.php' },
        { action: 'query' }
      );

      const calledUrl = mockFetch.mock.calls[0][0];
      expect(calledUrl).toContain('https://custom.wiki/api.php');
    });
  });

  describe('collectPaginated', () => {
    const mockConfig = {
      userAgent: 'TestBot/1.0',
      language: 'en',
    };

    it('collects items from single page response', async () => {
      const singlePageResponse = {
        batchcomplete: true,
        query: {
          allpages: [
            { pageid: 1, ns: 0, title: 'Page 1' },
            { pageid: 2, ns: 0, title: 'Page 2' },
          ],
        },
      };

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(singlePageResponse),
      });

      const items = await collectPaginated(
        { ...mockConfig, fetch: mockFetch },
        { action: 'query', list: 'allpages' },
        (response: { allpages?: Array<{ pageid: number; ns: number; title: string }> }) => response.allpages || []
      );

      expect(items).toHaveLength(2);
      expect(items[0].title).toBe('Page 1');
      expect(items[1].title).toBe('Page 2');
    });

    it('collects items from multiple pages', async () => {
      const page1 = {
        continue: { continue: '-||', apcontinue: 'Page 3' },
        query: {
          allpages: [
            { pageid: 1, ns: 0, title: 'Page 1' },
            { pageid: 2, ns: 0, title: 'Page 2' },
          ],
        },
      };

      const page2 = {
        batchcomplete: true,
        query: {
          allpages: [
            { pageid: 3, ns: 0, title: 'Page 3' },
          ],
        },
      };

      const mockFetch = vi.fn()
        .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(page1) })
        .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(page2) });

      const items = await collectPaginated(
        { ...mockConfig, fetch: mockFetch },
        { action: 'query', list: 'allpages' },
        (response: { allpages?: Array<{ pageid: number; ns: number; title: string }> }) => response.allpages || []
      );

      expect(items).toHaveLength(3);
      expect(mockFetch).toHaveBeenCalledTimes(2);
    });

    it('respects maxItems limit', async () => {
      const response = {
        continue: { continue: '-||', apcontinue: 'Page 3' },
        query: {
          allpages: [
            { pageid: 1, ns: 0, title: 'Page 1' },
            { pageid: 2, ns: 0, title: 'Page 2' },
            { pageid: 3, ns: 0, title: 'Page 3' },
          ],
        },
      };

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(response),
      });

      const items = await collectPaginated(
        { ...mockConfig, fetch: mockFetch },
        { action: 'query', list: 'allpages' },
        (response: { allpages?: Array<{ pageid: number; ns: number; title: string }> }) => response.allpages || [],
        2
      );

      expect(items).toHaveLength(2);
    });
  });
});
