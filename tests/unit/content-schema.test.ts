import { describe, it, expect } from 'vitest';
import { entry } from '../../src/lib/schema';

const valid = {
  title: 'A title',
  date: '2026-08-10',
  tags: ['essay'],
  deck: 'One sentence.',
};

describe('entry schema', () => {
  it('accepts the required fields alone and defaults links to an empty list', () => {
    expect(entry.parse(valid)).toEqual({ ...valid, links: [] });
  });

  it('accepts every optional field', () => {
    const full = {
      ...valid,
      dateLabel: '2022–2025',
      reading: '5 min',
      links: [{ label: 'code', href: 'https://example.com/repo' }],
    };
    expect(entry.parse(full)).toEqual(full);
  });

  it.each(['title', 'date', 'tags', 'deck'])('rejects an entry without %s', (field) => {
    expect(entry.safeParse({ ...valid, [field]: undefined }).success).toBe(false);
  });

  it.each(['2025', 'Aug 2026', '2026-13-01'])('rejects %s as a date', (date) => {
    expect(entry.safeParse({ ...valid, date }).success).toBe(false);
  });

  it('rejects an empty tag list', () => {
    expect(entry.safeParse({ ...valid, tags: [] }).success).toBe(false);
  });

  it('rejects a link that is not a URL', () => {
    const links = [{ label: 'code', href: 'example' }];
    expect(entry.safeParse({ ...valid, links }).success).toBe(false);
  });
});
