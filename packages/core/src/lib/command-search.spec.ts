import { describe, expect, it } from 'vitest';
import { scoreText, searchItems, type CommandItem } from './command-search.js';

describe('scoreText', () => {
  it('ranks a prefix over a later word over a substring over a subsequence', () => {
    const prefix = scoreText('gue', 'Guests');
    const word = scoreText('gue', 'Add guests');
    const inside = scoreText('ues', 'Guests');
    const gaps = scoreText('gst', 'Guests');
    expect(prefix).toBeGreaterThan(word);
    expect(word).toBeGreaterThan(inside);
    expect(inside).toBeGreaterThan(gaps);
    expect(gaps).toBeGreaterThan(0);
  });

  it('returns 0 when the letters are not all there in order', () => {
    expect(scoreText('tsg', 'Guests')).toBe(0);
    expect(scoreText('xyz', 'Guests')).toBe(0);
  });

  it('ignores case and accents', () => {
    expect(scoreText('cafe', 'Café list')).toBeGreaterThan(0.9);
    expect(scoreText('RSVP', 'rsvp settings')).toBeGreaterThan(0.9);
  });

  it('favours letters at word starts', () => {
    expect(scoreText('sd', 'Save the date')).toBeGreaterThan(
      scoreText('sd', 'Wasted')
    );
  });
});

describe('searchItems', () => {
  const items: CommandItem[] = [
    { value: 'new', label: 'New event' },
    { value: 'guests', label: 'Guests', group: 'Go to' },
    { value: 'inbox', label: 'Inbox', group: 'Go to', keywords: ['messages'] },
    { value: 'add', label: 'Add guest', group: 'Actions' },
  ];

  it('keeps the given order and groups with no query, ungrouped first', () => {
    expect(
      searchItems(items, '').map(group => [
        group.heading,
        group.items.map(item => item.value),
      ])
    ).toEqual([
      [undefined, ['new']],
      ['Go to', ['guests', 'inbox']],
      ['Actions', ['add']],
    ]);
  });

  it('drops groups with no match and sorts each group by score', () => {
    const groups = searchItems(items, 'gue');
    expect(groups.map(group => group.heading)).toEqual(['Go to', 'Actions']);
    expect(groups[0].items.map(item => item.value)).toEqual(['guests']);
  });

  it('finds an item by keyword', () => {
    const groups = searchItems(items, 'messages');
    expect(
      groups.flatMap(group => group.items.map(item => item.value))
    ).toEqual(['inbox']);
  });
});
