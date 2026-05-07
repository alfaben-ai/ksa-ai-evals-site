#!/usr/bin/env node
/**
 * sync-corpus.mjs
 *
 * Copies (mirrors) the corpus markdown files from the ksa-ai-evals git
 * submodule into Astro's src/content/provisions/ directory before each
 * build. The destination is gitignored so the submodule remains the
 * single source of truth.
 *
 * Run automatically by the `prebuild` and `predev` npm scripts.
 *
 * Why a sync step rather than configuring Astro to read from the submodule
 * directly: Astro content collections expect content under src/content/.
 * Configuring it to look elsewhere is possible but fragile across versions.
 * A 30-line sync script is more robust.
 */

import { readdirSync, statSync, mkdirSync, copyFileSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const SOURCE = join(ROOT, 'corpus-source', 'ksa_ai_evals', 'corpus');
const DEST = join(ROOT, 'src', 'content', 'provisions');

// Map directory names to canonical framework slugs. Anything in these
// directories that doesn't already declare `framework:` gets it injected
// based on the directory.
const DIR_TO_FRAMEWORK = {
  pdpl: 'pdpl',
  sdaia_ai: 'sdaia_ai',
  nca: 'nca',
};

function exists(path) {
  try {
    statSync(path);
    return true;
  } catch {
    return false;
  }
}

/**
 * Read a markdown file, ensure its YAML frontmatter contains a `framework`
 * field, and write the (possibly modified) content to dst.
 *
 * The simpler-format corpus files omit `framework:` because the library
 * infers it from the directory at load time. The website's content
 * collection schema requires it explicitly. To keep the corpus untouched,
 * we inject the field here when missing.
 */
function copyMarkdownWithFramework(src, dst, framework) {
  const content = readFileSync(src, 'utf8');

  if (!framework || /^framework:\s*\S/m.test(content)) {
    // Either we don't know the framework (top-level files) or it's
    // already declared — write through unchanged.
    writeFileSync(dst, content);
    return;
  }

  // Inject `framework: <fw>` into the existing YAML frontmatter, just
  // after the opening `---`.
  const fmMatch = content.match(/^---\r?\n/);
  if (!fmMatch) {
    // No frontmatter at all — write through; schema will reject if needed
    writeFileSync(dst, content);
    return;
  }
  const insertAt = fmMatch[0].length;
  const patched =
    content.slice(0, insertAt) +
    `framework: ${framework}\n` +
    content.slice(insertAt);
  writeFileSync(dst, patched);
}

function copyTree(src, dst, depth = 0, framework = null) {
  if (!exists(src)) {
    console.error(`[sync-corpus] Source directory does not exist: ${src}`);
    console.error(`[sync-corpus] Have you initialized the corpus-source submodule?`);
    console.error(`[sync-corpus]   git submodule update --init --recursive`);
    process.exit(1);
  }

  mkdirSync(dst, { recursive: true });

  for (const entry of readdirSync(src)) {
    const srcPath = join(src, entry);
    const dstPath = join(dst, entry);
    const stat = statSync(srcPath);

    if (stat.isDirectory()) {
      // Determine framework for the recursive call based on directory name
      const childFramework = DIR_TO_FRAMEWORK[entry] || framework;
      copyTree(srcPath, dstPath, depth + 1, childFramework);
    } else if (stat.isFile() && entry.endsWith('.md')) {
      // Skip README.md files at any level — they're for GitHub viewers
      // (the corpus repo and per-framework docs), not for website rendering.
      if (entry.toLowerCase() === 'readme.md') {
        continue;
      }
      // Skip the corpus root _index.md. It uses a `corpus_index` type with
      // a different schema than the per-framework _index.md files. The
      // website's homepage at / fills the same role for visitors.
      if (depth === 0 && entry === '_index.md') {
        continue;
      }
      copyMarkdownWithFramework(srcPath, dstPath, framework);
    }
  }
}

console.log('[sync-corpus] Mirroring corpus from submodule...');
console.log(`[sync-corpus]   source: ${SOURCE}`);
console.log(`[sync-corpus]   dest:   ${DEST}`);

// Wipe the destination first so removed files don't linger
if (existsSync(DEST)) {
  rmSync(DEST, { recursive: true, force: true });
}

copyTree(SOURCE, DEST);

// Count what we copied for visibility
function countFiles(dir) {
  let count = 0;
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      count += countFiles(path);
    } else if (entry.endsWith('.md')) {
      count++;
    }
  }
  return count;
}

const total = countFiles(DEST);
console.log(`[sync-corpus] Done. ${total} markdown files synced.`);
