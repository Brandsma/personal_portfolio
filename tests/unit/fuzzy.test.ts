import { describe, it, expect } from 'vitest';
import { fuzzyMatch } from '../../src/lib/fuzzy';

describe('fuzzyMatch', () => {
  it('matches everything on an empty query', () => {
    expect(fuzzyMatch('', 'anything')).toBe(true);
    expect(fuzzyMatch('   ', 'anything')).toBe(true);
  });

  it('forgives missing letters and case', () => {
    expect(fuzzyMatch('grphrag', 'GraphRAG reimplementation')).toBe(true);
  });

  it('does not forgive swapped letters', () => {
    expect(fuzzyMatch('garph', 'GraphRAG')).toBe(false);
  });

  it('never collects letters across words', () => {
    expect(fuzzyMatch('game', 'GraphRAG reimplementation')).toBe(false);
  });

  it('needs every query word, in any order', () => {
    expect(fuzzyMatch('flows invertible', 'invertible flows')).toBe(true);
    expect(fuzzyMatch('flows missing', 'invertible flows')).toBe(false);
  });
});
