import { describe, it, expect } from 'vitest';
import { fmtDate } from '../../src/lib/format';

describe('fmtDate', () => {
  it('prints day, capitalised month and year', () => {
    expect(fmtDate('2026-08-10')).toBe('10 Aug 2026');
  });

  it('has no leading zero', () => {
    expect(fmtDate('2024-03-05')).toBe('5 Mar 2024');
  });
});
