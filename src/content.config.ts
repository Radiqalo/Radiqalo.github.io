import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { MaterialShapes } from 'material-shapes-ts';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      category: z.string().default('设计'),
      tags: z.array(z.string()).default([]),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
      comments: z.boolean().default(true),
      readingTime: z.string().optional(),
      cover: image().or(z.string()).optional(),
      coverAlt: z.string().optional(),
      coverCaption: z.string().optional(),
      accentShape: z
        .enum(['clover', 'scallop', 'arch', 'burst', 'gem', 'pill', ...MaterialShapes.names])
        .default('clover'),
      accentTone: z
        .enum(['primary', 'secondary', 'tertiary'])
        .default('primary'),
    }),
});

export const collections = { blog };
