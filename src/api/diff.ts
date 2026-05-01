import type { WikipageDiff,DiffHunk,RevisionMeta} from "../types";

/**
 * Applies all hunks in `diff` to `beforeLines` and returns the resulting lines.
 * `beforeLines` must correspond to `diff.before`.
 */
export function applyDiff(beforeLines: string[], diff: WikipageDiff): string[] {
  const out: string[] = [...beforeLines];
  let offset = 0;

  for (const hunk of diff.hunks) {
    const start = hunk.beforeStart + offset + hunk.contextBefore.length;
    out.splice(start, hunk.removedLines.length, ...hunk.addedLines);
    offset += hunk.addedLines.length - hunk.removedLines.length;
  }

  return out;
}

export function invertDiff(diff: WikipageDiff): WikipageDiff {
  if (!diff.before) {
    throw new Error("Cannot invert a page-creation diff: before is null.");
  }

  const invertedHunks: DiffHunk[] = diff.hunks.map((hunk) => ({
    beforeStart: hunk.afterStart,
    afterStart: hunk.beforeStart,
    contextBefore: hunk.contextBefore,
    removedLines: hunk.addedLines,
    addedLines: hunk.removedLines,
    contextAfter: hunk.contextAfter,
  }));

  return {
    ...diff,
    before: diff.after,
    after: diff.before,
    hunks: invertedHunks,
    lineDelta: -diff.lineDelta,
    byteDelta: -diff.byteDelta,
    sectionChanges: diff.sectionChanges?.map((s) => ({
      ...s,
      kind:
        s.kind === "added"
          ? "removed"
          : s.kind === "removed"
          ? "added"
          : s.kind,
    })),
    categoryChanges: diff.categoryChanges?.map((c) => ({
      ...c,
      kind: c.kind === "added" ? "removed" : "added",
    })),
    templateChanges: diff.templateChanges,
  };
}

import crypto from "crypto";

const CONTEXT_SIZE = 3;

function sha1(text: string): string {
  return crypto.createHash("sha1").update(text).digest("hex");
}

function byteLength(text: string): number {
  return Buffer.byteLength(text, "utf8");
}

/**
 * Computes the longest common subsequence (line-level) between two arrays.
 * Returns an array of [beforeIndex, afterIndex] pairs for matching lines.
 */
function lcsMatches(a: string[], b: string[]): Array<[number, number]> {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array(n + 1).fill(0)
  );

  for (let i = m - 1; i >= 0; i--)
    for (let j = n - 1; j >= 0; j--)
      dp[i][j] =
        a[i] === b[j]
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);

  const matches: Array<[number, number]> = [];
  let i = 0, j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) { matches.push([i, j]); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  return matches;
}

/**
 * Builds a `WikipageDiff` from two raw wikitext strings and revision metadata.
 * `beforeMeta` may be null when creating a new page.
 */
export function buildDiff(
  beforeText: string | null,
  afterText: string,
  beforeMeta: RevisionMeta | null,
  afterMeta: Omit<RevisionMeta, "contentHash" | "byteSize">,
  wiki: string,
  pageTitle: string,
  pageId: number
): WikipageDiff {
  const afterHash = sha1(afterText);
  const afterBytes = byteLength(afterText);

  const after: RevisionMeta = {
    ...afterMeta,
    contentHash: afterHash,
    byteSize: afterBytes,
  };

  const beforeLines = beforeText ? beforeText.split("\n") : [];
  const afterLines = afterText.split("\n");

  // --- compute hunks --------------------------------------------------

  const matches = lcsMatches(beforeLines, afterLines);

  // Sentinel values to close the final hunk
  const sentinels: Array<[number, number]> = [
    ...matches,
    [beforeLines.length, afterLines.length],
  ];

  const hunks: DiffHunk[] = [];
  let bi = 0; // current position in beforeLines
  let ai = 0; // current position in afterLines

  for (const [bm, am] of sentinels) {
    const removedLines = beforeLines.slice(bi, bm);
    const addedLines = afterLines.slice(ai, am);

    if (removedLines.length > 0 || addedLines.length > 0) {
      const ctxBeforeStart = Math.max(0, bi - CONTEXT_SIZE);
      const ctxAfterEnd = Math.min(
        Math.max(beforeLines.length, afterLines.length),
        (bm === beforeLines.length ? bm : bm + 1) + CONTEXT_SIZE
      );

      hunks.push({
        beforeStart: ctxBeforeStart,
        afterStart: Math.max(0, ai - CONTEXT_SIZE),
        contextBefore: beforeLines.slice(ctxBeforeStart, bi),
        removedLines,
        addedLines,
        contextAfter: beforeLines.slice(bm, Math.min(bm + CONTEXT_SIZE, beforeLines.length)),
      });
    }

    // Advance past the matching line
    bi = bm + 1;
    ai = am + 1;
  }

  const lineDelta = afterLines.length - beforeLines.length;
  const byteDelta = afterBytes - (beforeMeta?.byteSize ?? 0);

  return {
    wiki,
    pageTitle,
    pageId,
    before: beforeMeta,
    after,
    hunks,
    lineDelta,
    byteDelta,
  };
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates internal consistency of a `WikipageDiff` without requiring the
 * full document text.
 *
 * Checks:
 * - Hunk order is strictly monotonically increasing by `beforeStart`.
 * - Hunks do not overlap in either the before or after coordinate space.
 * - `lineDelta` matches what the hunks imply.
 * - `byteDelta` sign is consistent with `before`/`after` byte sizes.
 * - `after.revisionId` is greater than `before.revisionId` (when both exist).
 */
export function validateDiff(diff: WikipageDiff): ValidationResult {
  const errors: string[] = [];

  // Revision ordering
  if (diff.before && diff.after.revisionId <= diff.before.revisionId) {
    errors.push(
      `after.revisionId (${diff.after.revisionId}) must exceed before.revisionId (${diff.before.revisionId}).`
    );
  }

  // Hunk consistency
  let impliedLineDelta = 0;
  let prevBeforeEnd = -1;
  let prevAfterEnd = -1;

  for (let i = 0; i < diff.hunks.length; i++) {
    const h = diff.hunks[i];
    const editBeforeStart = h.beforeStart + h.contextBefore.length;
    const editAfterStart = h.afterStart + h.contextBefore.length;
    const beforeEnd = editBeforeStart + h.removedLines.length;
    const afterEnd = editAfterStart + h.addedLines.length;

    if (editBeforeStart <= prevBeforeEnd) {
      errors.push(`Hunk ${i} overlaps or is out of order in before-space.`);
    }
    if (editAfterStart <= prevAfterEnd) {
      errors.push(`Hunk ${i} overlaps or is out of order in after-space.`);
    }

    impliedLineDelta += h.addedLines.length - h.removedLines.length;
    prevBeforeEnd = beforeEnd;
    prevAfterEnd = afterEnd;
  }

  if (impliedLineDelta !== diff.lineDelta) {
    errors.push(
      `lineDelta mismatch: stored ${diff.lineDelta}, hunks imply ${impliedLineDelta}.`
    );
  }

  if (diff.before) {
    const impliedByteDelta = diff.after.byteSize - diff.before.byteSize;
    if (impliedByteDelta !== diff.byteDelta) {
      errors.push(
        `byteDelta mismatch: stored ${diff.byteDelta}, revision sizes imply ${impliedByteDelta}.`
      );
    }
  }

  return { valid: errors.length === 0, errors };
}

export interface DiffStats {
  linesAdded: number;
  linesRemoved: number;
  linesChanged: number;
  hunkCount: number;
  lineDelta: number;
  byteDelta: number;
  sectionsAffected: string[];
  categoriesAdded: string[];
  categoriesRemoved: string[];
  templatesAffected: string[];
  tags: string[];
}

/**
 * Derives a human-readable statistics summary from a `WikipageDiff`.
 */
export function diffStats(diff: WikipageDiff): DiffStats {
  let linesAdded = 0;
  let linesRemoved = 0;

  for (const hunk of diff.hunks) {
    linesAdded += hunk.addedLines.length;
    linesRemoved += hunk.removedLines.length;
  }

  return {
    linesAdded,
    linesRemoved,
    linesChanged: Math.min(linesAdded, linesRemoved),
    hunkCount: diff.hunks.length,
    lineDelta: diff.lineDelta,
    byteDelta: diff.byteDelta,
    sectionsAffected:
      diff.sectionChanges?.map((s) => s.heading) ?? [],
    categoriesAdded:
      diff.categoryChanges
        ?.filter((c) => c.kind === "added")
        .map((c) => c.name) ?? [],
    categoriesRemoved:
      diff.categoryChanges
        ?.filter((c) => c.kind === "removed")
        .map((c) => c.name) ?? [],
    templatesAffected:
      diff.templateChanges?.map((t) => t.name) ?? [],
    tags: diff.tags ?? [],
  };
}