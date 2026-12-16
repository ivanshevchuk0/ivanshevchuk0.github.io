import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'
import { glob } from 'astro/loaders'
const shared = {title:z.string(), description:z.string(), label:z.string(), order:z.number()}
export const collections = {
  projects: defineCollection({loader:glob({pattern:'*.md',base:'./src/content/projects'}),schema:z.object({...shared,repo:z.url(),chart:z.array(z.tuple([z.string(),z.number(),z.number()])).optional(),caption:z.string().optional(),legend:z.tuple([z.string(),z.string()]).optional()})}),
  writing: defineCollection({loader:glob({pattern:'*.md',base:'./src/content/writing'}),schema:z.object({...shared,date:z.iso.date()})})
}
