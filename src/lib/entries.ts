import { getCollection } from 'astro:content';

/** Every essay and project, newest first. */
export async function getEntries() {
  const entries = [...(await getCollection('posts')), ...(await getCollection('work'))];
  return entries
    .map((entry) => ({ ...entry, href: `/${entry.collection}/${entry.slug}/` }))
    .sort((a, b) => b.data.date.localeCompare(a.data.date));
}

export type Entry = Awaited<ReturnType<typeof getEntries>>[number];
