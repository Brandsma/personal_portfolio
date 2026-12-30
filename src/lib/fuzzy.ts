/**
 * Every word of the query must appear, in order but with gaps allowed, inside
 * one single word of the text: "grphrag" finds "GraphRAG", but "game" does not
 * find "GraphRAG reimplementation" by collecting letters across words.
 */
const words = (s: string) =>
  s
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

function isSubsequence(needle: string, word: string): boolean {
  let i = 0;
  for (const ch of word) if (ch === needle[i]) i++;
  return i === needle.length;
}

export function fuzzyMatch(query: string, text: string): boolean {
  const hay = words(text);
  return words(query).every((term) => hay.some((word) => isSubsequence(term, word)));
}
