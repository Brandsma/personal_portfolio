/** '2026-08-10' → '10 Aug 2026' */
export function fmtDate(s: string): string {
  return new Date(s).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
