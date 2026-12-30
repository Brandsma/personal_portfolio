import { z } from 'astro/zod';

/** Frontmatter of every entry, essays and projects alike. */
export const entry = z.object({
  title: z.string(),
  date: z.string().date(), // sort key, always a full date
  dateLabel: z.string().optional(), // shown instead of the date: '2025', '2022–2025'
  tags: z.array(z.string()).min(1),
  reading: z.string().optional(), // '5 min'
  deck: z.string(),
  links: z.array(z.object({ label: z.string(), href: z.string().url() })).default([]),
});
