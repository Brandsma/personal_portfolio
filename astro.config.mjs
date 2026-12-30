import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeExternalLinks from 'rehype-external-links';

export default defineConfig({
  site: 'https://abebrandsma.com',
  output: 'static',
  trailingSlash: 'always',
  redirects: {
    '/posts/': '/archive/',
    '/work/': '/archive/',
  },
  compressHTML: true,
  integrations: [mdx()],
  image: {
    remotePatterns: [
      { protocol: 'https', hostname: 'i.imgur.com' },
      { protocol: 'https', hostname: 'i.postimg.cc' },
      { protocol: 'https', hostname: 'postimg.cc' },
    ],
  },
  markdown: {
    syntaxHighlight: false,
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex, [rehypeExternalLinks, { target: '_blank', rel: [] }]],
  },
});
