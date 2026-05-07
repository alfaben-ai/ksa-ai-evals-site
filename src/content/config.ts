import { defineCollection, z } from 'astro:content';

/**
 * Schema for corpus provisions.
 *
 * Mirrors the YAML frontmatter structure used by ksa_ai_evals/corpus markdown
 * files. The schema is permissive on optional fields because the corpus
 * contains files in two formats:
 *   - Rich format: full applicability metadata, relationships, etc.
 *   - Simpler format: text + citation only (legacy v0.1, being upgraded)
 *
 * Validation runs at build time. If a corpus file has a typo or missing
 * required field, the build fails with a clear error pointing at the file.
 */
const provisionSchema = z.object({
  // Required — every provision must have these
  id: z.string(),
  framework: z.enum(['pdpl', 'sdaia_ai', 'nca']),
  citation: z.string().optional(), // index/overview files have no citation

  // Source attribution
  citation_url: z.string().url().optional(),
  source_quality: z.enum([
    'official_en',
    'official_en_pdf',
    'official_translation',
    'secondary_translation',
    'paraphrase_from_secondary_sources',
    'unknown',
  ]).optional(),
  version: z.string().optional(),

  // Display metadata — used heavily by the website
  title: z.string().optional(),
  description: z.string().optional(),
  plain_language_summary: z.string().optional(),

  // Type discriminator — distinguishes navigation files from provisions
  type: z.enum(['framework_index', 'provision', 'overview']).optional(),

  // Framework metadata (only on _index.md files)
  framework_meta: z.object({
    full_name: z.string().optional(),
    authority: z.string().optional(),
    legal_basis: z.string().optional(),
    enforceable_since: z.string().optional(),
    legally_binding: z.boolean().optional(),
    current_version: z.string().optional(),
  }).optional(),

  // Coverage status (on _index.md files)
  coverage_status: z.object({
    total_articles: z.number().optional(),
    total_principles: z.number().optional(),
    total_controls: z.number().optional(),
    covered: z.number().optional(),
    ir_provisions_covered: z.number().optional(),
    status: z.string().optional(),
  }).optional(),

  // Applicability metadata (rich-format provisions)
  applies_to: z.object({
    data_categories: z.array(z.string()).optional(),
    system_capabilities: z.array(z.string()).optional(),
    deployment_contexts: z.array(z.string()).optional(),
    sectors: z.array(z.string()).optional(),
    triggers_when: z.array(z.string()).optional(),
  }).optional(),

  // Relationship graph
  relationships: z.object({
    implements: z.array(z.string()).optional(),
    implemented_by: z.array(z.string()).optional(),
    see_also: z.array(z.string()).optional(),
    parallels_in_other_frameworks: z.array(z.string()).optional(),
  }).optional(),

  tags: z.array(z.string()).optional(),
});

export const collections = {
  // The 'provisions' collection points at the corpus folder inside the submodule.
  // Astro's content config is configured to look at this path during build.
  provisions: defineCollection({
    type: 'content',
    schema: provisionSchema,
  }),
};
