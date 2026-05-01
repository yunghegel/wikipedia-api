import { describe, it, expect, vi } from 'vitest';
import { createWikipediaClient } from '../client';
import { makeRequest } from '../utils/request';

vi.mock('../utils/request', async () => {
  const actual = await vi.importActual<typeof import('../utils/request')>('../utils/request');
  return {
    ...actual,
    makeRequest: vi.fn(),
    collectPaginated: vi.fn(),
    paginatedRequest: vi.fn(),
  };
});

describe('Structured Content', () => {
  const client = createWikipediaClient('test-agent');

  it('should fetch and structure page content', async () => {
    vi.mocked(makeRequest).mockResolvedValue({
      parse: {
        title: 'Test Page',
        pageid: 123,
        displaytitle: 'Test Page Title',
        text: `
          <p>Intro paragraph 1.</p>
          <p>Intro paragraph 2.</p>
          <h2 id="Section_1">Section 1</h2>
          <p>Section 1 paragraph 1.</p>
          <h3 id="Subsection_1.1">Subsection 1.1</h3>
          <p>Subsection 1.1 paragraph 1.</p>
          <h2 id="Citations">Citations</h2>
          <ol class="references">
            <li id="cite_note-1">Citation 1</li>
          </ol>
        `,
        sections: [
          { index: '1', level: '2', line: 'Section 1', number: '1', anchor: 'Section_1' },
          { index: '2', level: '3', line: 'Subsection 1.1', number: '1.1', anchor: 'Subsection_1.1' },
          { index: '3', level: '2', line: 'Citations', number: '2', anchor: 'Citations' },
        ],
      },
    });

    const structured = await client.getStructuredContent('Test Page');

    expect(structured.title).toBe('Test Page Title');
    expect(structured.intro).toHaveLength(2);
    expect(structured.intro[0].text).toBe('Intro paragraph 1.');
    
    expect(structured.sections).toHaveLength(2); // Section 1 and Citations
    expect(structured.sections[0].title).toBe('Section 1');
    expect(structured.sections[0].blocks).toHaveLength(1);
    expect(structured.sections[0].blocks[0].text).toBe('Section 1 paragraph 1.');
    
    expect(structured.sections[0].subsections).toHaveLength(1);
    expect(structured.sections[0].subsections[0].title).toBe('Subsection 1.1');
    expect(structured.sections[0].subsections[0].blocks[0].text).toBe('Subsection 1.1 paragraph 1.');

    expect(structured.citations).toHaveLength(1);
    expect(structured.citations[0].text).toBe('Citation 1');
  });
});
