import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getEntries } from '../lib/entries';
import { DESCRIPTION } from '../lib/site';

export async function GET(context: APIContext) {
  const entries = await getEntries();
  return rss({
    title: 'Abe Brandsma',
    description: DESCRIPTION,
    site: context.site!,
    items: entries.map(({ data, href }) => ({
      title: data.title,
      description: data.deck,
      link: href,
      pubDate: new Date(data.date),
      categories: data.tags,
    })),
  });
}
