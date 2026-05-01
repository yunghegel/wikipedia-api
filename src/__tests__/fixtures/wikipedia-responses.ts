/**
 * Mock Wikipedia API responses for testing
 * These are based on real API responses with some data simplified
 */

import type { ApiResponse, Namespace } from '../../types';

/** Sample page info response for "Albert Einstein" */
export const pageInfoResponse: ApiResponse<{
  pages: Array<{
    pageid: number;
    ns: Namespace;
    title: string;
    contentmodel: string;
    pagelanguage: string;
    pagelanguagehtmlcode: string;
    pagelanguagedir: string;
    touched: string;
    lastrevid: number;
    length: number;
    protection: Array<{ type: string; level: string; expiry: string }>;
    restrictiontypes: string[];
    fullurl: string;
    editurl: string;
    canonicalurl: string;
    displaytitle: string;
  }>;
}> = {
  batchcomplete: true,
  query: {
    pages: [
      {
        pageid: 736,
        ns: 0,
        title: 'Albert Einstein',
        contentmodel: 'wikitext',
        pagelanguage: 'en',
        pagelanguagehtmlcode: 'en',
        pagelanguagedir: 'ltr',
        touched: '2024-01-15T10:30:00Z',
        lastrevid: 1234567890,
        length: 187654,
        protection: [
          { type: 'edit', level: 'autoconfirmed', expiry: 'infinity' },
          { type: 'move', level: 'sysop', expiry: 'infinity' },
        ],
        restrictiontypes: ['edit', 'move'],
        fullurl: 'https://en.wikipedia.org/wiki/Albert_Einstein',
        editurl: 'https://en.wikipedia.org/w/index.php?title=Albert_Einstein&action=edit',
        canonicalurl: 'https://en.wikipedia.org/wiki/Albert_Einstein',
        displaytitle: 'Albert Einstein',
      },
    ],
  },
};

/** Sample missing page response */
export const missingPageResponse: ApiResponse<{
  pages: Array<{
    ns: Namespace;
    title: string;
    missing: boolean;
  }>;
}> = {
  batchcomplete: true,
  query: {
    pages: [
      {
        ns: 0,
        title: 'This Page Does Not Exist 12345',
        missing: true,
      },
    ],
  },
};

/** Sample parse response with full page structure */
export const parseResponse = {
  parse: {
    title: 'Albert Einstein',
    pageid: 736,
    revid: 1234567890,
    text: '<div class="mw-parser-output"><p><b>Albert Einstein</b> was a German-born theoretical physicist...</p></div>',
    langlinks: [
      { lang: 'de', url: 'https://de.wikipedia.org/wiki/Albert_Einstein', langname: 'German', autonym: 'Deutsch', title: 'Albert Einstein' },
      { lang: 'fr', url: 'https://fr.wikipedia.org/wiki/Albert_Einstein', langname: 'French', autonym: 'français', title: 'Albert Einstein' },
      { lang: 'es', url: 'https://es.wikipedia.org/wiki/Albert_Einstein', langname: 'Spanish', autonym: 'español', title: 'Albert Einstein' },
    ],
    categories: [
      { sortkey: 'Einstein, Albert', category: '1879 births', hidden: false },
      { sortkey: 'Einstein, Albert', category: '1955 deaths', hidden: false },
      { sortkey: 'Einstein, Albert', category: 'Albert Einstein', hidden: false },
      { sortkey: 'Einstein, Albert', category: 'German physicists', hidden: false },
      { sortkey: 'Einstein, Albert', category: 'Nobel laureates in Physics', hidden: false },
      { sortkey: '', category: 'Good articles', hidden: true },
    ],
    links: [
      { ns: 0, title: 'Physics', exists: true },
      { ns: 0, title: 'Theory of relativity', exists: true },
      { ns: 0, title: 'Quantum mechanics', exists: true },
      { ns: 0, title: 'Nobel Prize in Physics', exists: true },
      { ns: 0, title: 'Mass–energy equivalence', exists: true },
      { ns: 0, title: 'Photoelectric effect', exists: true },
      { ns: 0, title: 'Brownian motion', exists: true },
      { ns: 0, title: 'Special relativity', exists: true },
      { ns: 0, title: 'General relativity', exists: true },
    ],
    templates: [
      { ns: 10, title: 'Template:Infobox scientist', exists: true },
      { ns: 10, title: 'Template:Birth date', exists: true },
      { ns: 10, title: 'Template:Death date and age', exists: true },
      { ns: 10, title: 'Template:Cite book', exists: true },
      { ns: 10, title: 'Template:Cite journal', exists: true },
      { ns: 10, title: 'Template:Reflist', exists: true },
    ],
    images: [
      'Einstein_1921_by_F_Schmutzer_-_restoration.jpg',
      'Albert_Einstein_signature_1934.svg',
      'Einstein_patridge.jpg',
      'Einsteins_office.jpg',
    ],
    externallinks: [
      'https://www.nobelprize.org/prizes/physics/1921/einstein/biographical/',
      'https://www.einstein.caltech.edu/',
      'https://alberteinstein.info/',
    ],
    sections: [
      { toclevel: 1, level: '2', line: 'Biography', number: '1', index: '1', fromtitle: 'Albert_Einstein', byteoffset: 1234, anchor: 'Biography' },
      { toclevel: 2, level: '3', line: 'Early life', number: '1.1', index: '2', fromtitle: 'Albert_Einstein', byteoffset: 2345, anchor: 'Early_life' },
      { toclevel: 2, level: '3', line: 'Education', number: '1.2', index: '3', fromtitle: 'Albert_Einstein', byteoffset: 5678, anchor: 'Education' },
      { toclevel: 1, level: '2', line: 'Scientific career', number: '2', index: '4', fromtitle: 'Albert_Einstein', byteoffset: 10234, anchor: 'Scientific_career' },
      { toclevel: 2, level: '3', line: 'Special relativity', number: '2.1', index: '5', fromtitle: 'Albert_Einstein', byteoffset: 15678, anchor: 'Special_relativity' },
      { toclevel: 2, level: '3', line: 'General relativity', number: '2.2', index: '6', fromtitle: 'Albert_Einstein', byteoffset: 25678, anchor: 'General_relativity' },
      { toclevel: 1, level: '2', line: 'Awards and honors', number: '3', index: '7', fromtitle: 'Albert_Einstein', byteoffset: 45678, anchor: 'Awards_and_honors' },
      { toclevel: 1, level: '2', line: 'Legacy', number: '4', index: '8', fromtitle: 'Albert_Einstein', byteoffset: 55678, anchor: 'Legacy' },
      { toclevel: 1, level: '2', line: 'See also', number: '5', index: '9', fromtitle: 'Albert_Einstein', byteoffset: 65678, anchor: 'See_also' },
      { toclevel: 1, level: '2', line: 'References', number: '6', index: '10', fromtitle: 'Albert_Einstein', byteoffset: 75678, anchor: 'References' },
    ],
    displaytitle: 'Albert Einstein',
    iwlinks: [
      { prefix: 'commons', url: 'https://commons.wikimedia.org/wiki/Albert_Einstein', title: 'Albert Einstein' },
      { prefix: 'wikiquote', url: 'https://en.wikiquote.org/wiki/Albert_Einstein', title: 'Albert Einstein' },
    ],
    properties: [
      { name: 'defaultsort', value: 'Einstein, Albert' },
      { name: 'wikibase_item', value: 'Q937' },
    ],
  },
};

/** Sample search response */
export const searchResponse: ApiResponse<{
  search: Array<{
    ns: Namespace;
    title: string;
    pageid: number;
    size: number;
    wordcount: number;
    snippet: string;
    timestamp: string;
  }>;
  searchinfo: {
    totalhits: number;
    suggestion?: string;
    suggestionsnippet?: string;
  };
}> = {
  batchcomplete: true,
  query: {
    searchinfo: {
      totalhits: 12543,
    },
    search: [
      {
        ns: 0,
        title: 'Albert Einstein',
        pageid: 736,
        size: 187654,
        wordcount: 18234,
        snippet: '<span class="searchmatch">Albert</span> <span class="searchmatch">Einstein</span> was a German-born theoretical physicist...',
        timestamp: '2024-01-15T10:30:00Z',
      },
      {
        ns: 0,
        title: 'Einstein family',
        pageid: 1234567,
        size: 34567,
        wordcount: 4567,
        snippet: 'The <span class="searchmatch">Einstein</span> family is the family of physicist <span class="searchmatch">Albert</span> <span class="searchmatch">Einstein</span>...',
        timestamp: '2024-01-10T05:20:00Z',
      },
    ],
  },
};

/** Sample category members response */
export const categoryMembersResponse: ApiResponse<{
  categorymembers: Array<{
    pageid: number;
    ns: Namespace;
    title: string;
    sortkey: string;
    sortkeyprefix: string;
    type: string;
    timestamp: string;
  }>;
}> = {
  batchcomplete: true,
  continue: {
    continue: '-||',
    cmcontinue: 'page|4e4558542050414745|12345678',
  },
  query: {
    categorymembers: [
      { pageid: 736, ns: 0, title: 'Albert Einstein', sortkey: 'EINSTEIN, ALBERT', sortkeyprefix: 'Einstein, Albert', type: 'page', timestamp: '2020-05-15T10:00:00Z' },
      { pageid: 21234, ns: 0, title: 'Isaac Newton', sortkey: 'NEWTON, ISAAC', sortkeyprefix: 'Newton, Isaac', type: 'page', timestamp: '2020-03-10T08:00:00Z' },
      { pageid: 34567, ns: 0, title: 'Marie Curie', sortkey: 'CURIE, MARIE', sortkeyprefix: 'Curie, Marie', type: 'page', timestamp: '2020-04-20T14:00:00Z' },
    ],
  },
};

/** Sample revisions response */
export const revisionsResponse: ApiResponse<{
  pages: Array<{
    pageid: number;
    ns: Namespace;
    title: string;
    revisions: Array<{
      revid: number;
      parentid: number;
      minor: boolean;
      user: string;
      userid: number;
      timestamp: string;
      size: number;
      comment: string;
      slots: {
        main: {
          contentmodel: string;
          contentformat: string;
          content: string;
        };
      };
    }>;
  }>;
}> = {
  batchcomplete: true,
  query: {
    pages: [
      {
        pageid: 736,
        ns: 0,
        title: 'Albert Einstein',
        revisions: [
          {
            revid: 1234567890,
            parentid: 1234567889,
            minor: false,
            user: 'ExampleEditor',
            userid: 12345,
            timestamp: '2024-01-15T10:30:00Z',
            size: 187654,
            comment: 'Updated references section',
            slots: {
              main: {
                contentmodel: 'wikitext',
                contentformat: 'text/x-wiki',
                content: '{{Infobox scientist\n| name = Albert Einstein\n| image = Einstein 1921.jpg\n}}\n\n\'\'\'Albert Einstein\'\'\' (14 March 1879 – 18 April 1955) was a German-born theoretical physicist...',
              },
            },
          },
        ],
      },
    ],
  },
};

/** Sample API error response */
export const errorResponse = {
  error: {
    code: 'invalidtitle',
    info: 'Bad title "[[Invalid]]".',
    docref: 'See https://en.wikipedia.org/w/api.php for API usage.',
  },
  servedby: 'mw1234',
};

/** Sample all pages response with continuation */
export const allPagesResponse: ApiResponse<{
  allpages: Array<{
    pageid: number;
    ns: Namespace;
    title: string;
  }>;
}> = {
  continue: {
    continue: '-||',
    apcontinue: 'Albert_Einstein_(disambiguation)',
  },
  query: {
    allpages: [
      { pageid: 736, ns: 0, title: 'Albert Einstein' },
      { pageid: 737, ns: 0, title: 'Albert Einstein Award' },
      { pageid: 738, ns: 0, title: 'Albert Einstein College of Medicine' },
    ],
  },
};

/** Sample random pages response */
export const randomPagesResponse: ApiResponse<{
  random: Array<{
    id: number;
    ns: Namespace;
    title: string;
  }>;
}> = {
  batchcomplete: true,
  query: {
    random: [
      { id: 12345, ns: 0, title: 'Randomville, California' },
      { id: 23456, ns: 0, title: 'List of random things' },
      { id: 34567, ns: 0, title: 'Random musician' },
    ],
  },
};

/** Sample recent changes response */
export const recentChangesResponse: ApiResponse<{
  recentchanges: Array<{
    type: string;
    ns: Namespace;
    title: string;
    pageid: number;
    revid: number;
    old_revid: number;
    rcid: number;
    user: string;
    userid: number;
    oldlen: number;
    newlen: number;
    timestamp: string;
    comment: string;
  }>;
}> = {
  continue: {
    continue: '-||',
    rccontinue: '20240115103000|12345678',
  },
  query: {
    recentchanges: [
      {
        type: 'edit',
        ns: 0,
        title: 'Albert Einstein',
        pageid: 736,
        revid: 1234567890,
        old_revid: 1234567889,
        rcid: 98765432,
        user: 'ExampleEditor',
        userid: 12345,
        oldlen: 187600,
        newlen: 187654,
        timestamp: '2024-01-15T10:30:00Z',
        comment: 'Updated references section',
      },
      {
        type: 'new',
        ns: 0,
        title: 'New Article About Science',
        pageid: 99999999,
        revid: 1234567891,
        old_revid: 0,
        rcid: 98765433,
        user: 'NewEditor',
        userid: 67890,
        oldlen: 0,
        newlen: 5000,
        timestamp: '2024-01-15T10:29:00Z',
        comment: 'Created new article',
      },
    ],
  },
};

/** Sample comprehensive page response with all properties */
export const fullPageResponse: ApiResponse<{
  pages: Array<{
    pageid: number;
    ns: Namespace;
    title: string;
    contentmodel: string;
    pagelanguage: string;
    touched: string;
    lastrevid: number;
    length: number;
    fullurl: string;
    editurl: string;
    canonicalurl: string;
    displaytitle: string;
    protection: Array<{ type: string; level: string; expiry: string }>;
    revisions: Array<{
      revid: number;
      parentid: number;
      user: string;
      timestamp: string;
      comment: string;
      slots: { main: { content: string; contentmodel: string; contentformat: string } };
    }>;
    categories: Array<{ ns: number; title: string; sortkey: string; hidden?: boolean }>;
    links: Array<{ ns: number; title: string }>;
    images: Array<{ ns: number; title: string }>;
    templates: Array<{ ns: number; title: string }>;
    extlinks: Array<{ url: string }>;
    langlinks: Array<{ lang: string; title: string; url: string }>;
    pageprops: {
      defaultsort: string;
      wikibase_item: string;
      page_image_free: string;
    };
    extract: string;
    thumbnail: { source: string; width: number; height: number };
    pageimage: string;
  }>;
  normalized: Array<{ from: string; to: string }>;
  redirects: Array<{ from: string; to: string }>;
}> = {
  batchcomplete: true,
  query: {
    normalized: [
      { from: 'albert_einstein', to: 'Albert Einstein' },
    ],
    redirects: [],
    pages: [
      {
        pageid: 736,
        ns: 0,
        title: 'Albert Einstein',
        contentmodel: 'wikitext',
        pagelanguage: 'en',
        touched: '2024-01-15T10:30:00Z',
        lastrevid: 1234567890,
        length: 187654,
        fullurl: 'https://en.wikipedia.org/wiki/Albert_Einstein',
        editurl: 'https://en.wikipedia.org/w/index.php?title=Albert_Einstein&action=edit',
        canonicalurl: 'https://en.wikipedia.org/wiki/Albert_Einstein',
        displaytitle: 'Albert Einstein',
        protection: [
          { type: 'edit', level: 'autoconfirmed', expiry: 'infinity' },
        ],
        revisions: [
          {
            revid: 1234567890,
            parentid: 1234567889,
            user: 'ExampleEditor',
            timestamp: '2024-01-15T10:30:00Z',
            comment: 'Updated references',
            slots: {
              main: {
                content: '{{Infobox scientist...}}',
                contentmodel: 'wikitext',
                contentformat: 'text/x-wiki',
              },
            },
          },
        ],
        categories: [
          { ns: 14, title: 'Category:1879 births', sortkey: 'Einstein, Albert' },
          { ns: 14, title: 'Category:Nobel laureates in Physics', sortkey: 'Einstein, Albert' },
        ],
        links: [
          { ns: 0, title: 'Physics' },
          { ns: 0, title: 'Nobel Prize' },
        ],
        images: [
          { ns: 6, title: 'File:Einstein_1921.jpg' },
        ],
        templates: [
          { ns: 10, title: 'Template:Infobox scientist' },
        ],
        extlinks: [
          { url: 'https://www.nobelprize.org/prizes/physics/1921/einstein/' },
        ],
        langlinks: [
          { lang: 'de', title: 'Albert Einstein', url: 'https://de.wikipedia.org/wiki/Albert_Einstein' },
        ],
        pageprops: {
          defaultsort: 'Einstein, Albert',
          wikibase_item: 'Q937',
          page_image_free: 'Einstein_1921.jpg',
        },
        extract: 'Albert Einstein was a German-born theoretical physicist who developed the theory of relativity.',
        thumbnail: {
          source: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Einstein_1921.jpg/220px-Einstein_1921.jpg',
          width: 220,
          height: 289,
        },
        pageimage: 'Einstein_1921.jpg',
      },
    ],
  },
};
