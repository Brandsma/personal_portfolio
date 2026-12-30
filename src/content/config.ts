import { defineCollection } from 'astro:content';
import { entry } from '../lib/schema';

export const collections = {
  posts: defineCollection({ type: 'content', schema: entry }),
  work: defineCollection({ type: 'content', schema: entry }),
};
