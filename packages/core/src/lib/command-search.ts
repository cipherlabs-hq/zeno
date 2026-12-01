/**
 * Fuzzy search for command menus and comboboxes.
 *
 * Scoring follows the order a person expects, as command-score (cmdk) does:
 * the whole query at the start of the label beats it at the start of a later
 * word, which beats it anywhere inside, which beats its letters in order with
 * gaps. Keywords count, a little less than the label. A score of 0 means no
 * match. The functions are pure, so the same ranking runs in any framework.
 */

/** One entry in a command menu or a combobox. */
export interface CommandItem {
  /** What `select` reports and a combobox submits. Unique in the list. */
  value: string;
  /** The text shown and searched. */
  label: string;
  /** The heading of the group this entry sits under. */
  group?: string;
  /** More words that find this entry, such as synonyms. Not shown. */
  keywords?: string[];
  /** A second line in a quieter colour. */
  description?: string;
  /** Keys shown on the right, such as `['⌘', 'N']`. Display only. */
  shortcut?: string[];
  /** A `zeno-icon` name shown before the label. */
  icon?: string;
  disabled?: boolean;
}

/** A group heading and its entries, in display order. */
export interface CommandGroup {
  heading?: string;
  items: CommandItem[];
}

const WORD_BREAK = /[\s\-_/.,:;()[\]]/;

function normalise(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/** Scores `query` against one string, from 0 (no match) to 1. */
export function scoreText(query: string, text: string): number {
  const q = normalise(query.trim());
  if (!q) return 1;
  const t = normalise(text);
  if (!t) return 0;
  if (t === q) return 1;
  if (t.startsWith(q)) return 0.95;

  const at = t.indexOf(q);
  if (at > 0) {
    // At the start of a later word, or inside a word.
    return WORD_BREAK.test(t[at - 1]) ? 0.85 : 0.7;
  }

  // The letters in order, with gaps. Letters at word starts and runs of
  // consecutive letters score higher; long gaps score lower.
  let score = 0;
  let from = 0;
  let previous = -2;
  for (const letter of q) {
    if (WORD_BREAK.test(letter)) continue;
    const found = t.indexOf(letter, from);
    if (found === -1) return 0;
    if (found === previous + 1) {
      score += 1;
    } else if (found === 0 || WORD_BREAK.test(t[found - 1])) {
      score += 0.8;
    } else {
      score += 0.3 / Math.min(found - from + 1, 5);
    }
    previous = found;
    from = found + 1;
  }
  const letters = [...q].filter(letter => !WORD_BREAK.test(letter)).length;
  // Below every contiguous match.
  return letters === 0 ? 0 : 0.6 * (score / letters);
}

/** Scores an item by its label and keywords. */
export function scoreItem(query: string, item: CommandItem): number {
  let best = scoreText(query, item.label);
  for (const keyword of item.keywords ?? []) {
    best = Math.max(best, scoreText(query, keyword) * 0.9);
  }
  return best;
}

/**
 * Filters and orders the items for a query, and groups them. With no query
 * the order is the order given. With one, groups keep their first-seen order
 * but each group's items sort by score, and groups with no match disappear.
 * Items with no group come first, under no heading.
 */
export function searchItems(
  items: readonly CommandItem[],
  query: string
): CommandGroup[] {
  const searching = query.trim() !== '';
  const groups = new Map<string, { item: CommandItem; score: number }[]>();
  for (const item of items) {
    const score = searching ? scoreItem(query, item) : 1;
    if (score <= 0) continue;
    const key = item.group ?? '';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push({ item, score });
  }

  const ordered = [...groups.entries()].sort(([a], [b]) =>
    a === '' ? -1 : b === '' ? 1 : 0
  );
  return ordered.map(([heading, entries]) => ({
    heading: heading || undefined,
    items: (searching
      ? [...entries].sort((a, b) => b.score - a.score)
      : entries
    ).map(entry => entry.item),
  }));
}
