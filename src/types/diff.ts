/**
 * A Wikipedia page diff (edit) specification.
 *
 * Given `WikipageDiff` and either `before` or `after` revision content,
 * the other state can be fully reconstructed by applying or inverting the hunks.
 */

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------

/** Zero-based line index within a document. */
export type LineIndex = number;

/** SHA-1 content hash of the full wikitext at a given revision. */
export type ContentHash = string;

/** Unix timestamp in milliseconds. */
export type Timestamp = number;

// ---------------------------------------------------------------------------
// Page identity & revision metadata
// ---------------------------------------------------------------------------

export interface RevisionMeta {
  /** Revision ID assigned by MediaWiki (monotonically increasing per wiki). */
  revisionId: number;

  /** Wall-clock time the revision was saved. */
  timestamp: Timestamp;

  /**
   * Editor identity.
   * Registered users supply a username; anonymous editors supply an IP address.
   */
  editor:
    | { type: "registered"; username: string; userId: number }
    | { type: "anonymous"; ip: string };

  /** Optional editor-supplied summary describing the change. */
  editSummary: string | null;

  /** True when the edit was marked minor by the editor. */
  isMinor: boolean;

  /** True when the revision was produced by an automated bot account. */
  isBot: boolean;

  /** SHA-1 of the full wikitext at this revision (MediaWiki `sha1` field). */
  contentHash: ContentHash;

  /** Byte size of the wikitext at this revision. */
  byteSize: number;
}

// ---------------------------------------------------------------------------
// Diff hunks (line-oriented, unified-diff style)
// ---------------------------------------------------------------------------

/**
 * A single contiguous region of change.
 *
 * Lines are stored without trailing newlines.
 *
 * Reconstruction contract:
 *   - To obtain `after` from `before`: replace lines
 *     [beforeStart, beforeStart + removedLines.length) with `addedLines`.
 *   - To obtain `before` from `after`: replace lines
 *     [afterStart, afterStart + addedLines.length) with `removedLines`.
 */
export interface DiffHunk {
  /**
   * Zero-based line index in the BEFORE document where this hunk begins.
   * The first `contextLines.length` lines are shared context (unchanged).
   */
  beforeStart: LineIndex;

  /**
   * Zero-based line index in the AFTER document where this hunk begins.
   * Mirrors `beforeStart` adjusted for all preceding insertions/deletions.
   */
  afterStart: LineIndex;

  /**
   * Unchanged lines immediately before the edit within this hunk.
   * Included so the hunk is self-locating without the full document.
   */
  contextBefore: string[];

  /** Lines present in `before` but absent in `after` (deletions). */
  removedLines: string[];

  /** Lines present in `after` but absent in `before` (insertions). */
  addedLines: string[];

  /**
   * Unchanged lines immediately after the edit within this hunk.
   * Included for symmetric context and conflict detection.
   */
  contextAfter: string[];
}

// ---------------------------------------------------------------------------
// Section-level change summary (optional structural metadata)
// ---------------------------------------------------------------------------

/** Describes how a named wiki section was affected by the edit. */
export interface SectionChange {
  /** Section heading text, e.g. "History" or "References". */
  heading: string;

  /** Heading depth: 1 = `=…=`, 2 = `==…==`, etc. */
  depth: number;

  kind:
    | "added"       // Section did not exist in `before`
    | "removed"     // Section does not exist in `after`
    | "modified"    // Section exists in both but content changed
    | "moved"       // Section exists in both but position changed
    | "renamed";    // Heading text changed (possibly content too)

  /** Populated only when `kind === "renamed"`. */
  previousHeading?: string;
}

// ---------------------------------------------------------------------------
// Category & template changes (structured wikitext metadata)
// ---------------------------------------------------------------------------

export interface CategoryChange {
  name: string;
  kind: "added" | "removed";
  sortKey: string | null;
}

export interface TemplateChange {
  name: string;
  kind: "added" | "removed" | "modified";
}

// ---------------------------------------------------------------------------
// Top-level diff document
// ---------------------------------------------------------------------------

export interface WikipageDiff {
  /** The wiki this page belongs to, e.g. "en.wikipedia.org". */
  wiki: string;

  /** Normalised page title, e.g. "Marie Curie". */
  pageTitle: string;

  /** Numeric page ID (stable across renames). */
  pageId: number;

  /**
   * Metadata for the revision BEFORE this edit.
   * `null` when this diff represents the page's first revision (creation).
   */
  before: RevisionMeta | null;

  /** Metadata for the revision AFTER this edit (the new revision). */
  after: RevisionMeta;

  /**
   * Ordered list of changed regions in document order (by `beforeStart`).
   * Applying all hunks in sequence to `before` produces `after`.
   * An empty array means the metadata changed but the wikitext is identical.
   */
  hunks: DiffHunk[];

  /**
   * Net line delta: `after.lineCount - before.lineCount`.
   * Derivable from `hunks` but stored for quick inspection.
   */
  lineDelta: number;

  /**
   * Net byte delta: `after.byteSize - before.byteSize`.
   * Negative = content was removed; positive = content was added.
   */
  byteDelta: number;

  /** Per-section structural summary. Omitted if not computed. */
  sectionChanges?: SectionChange[];

  /** Category additions/removals detected in this edit. */
  categoryChanges?: CategoryChange[];

  /** Template additions/removals/modifications detected in this edit. */
  templateChanges?: TemplateChange[];

  /**
   * Tags applied by MediaWiki or editing tools, e.g.
   * "mobile edit", "VisualEditor", "AWB", "reverted".
   */
  tags?: string[];
}