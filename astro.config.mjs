// @ts-check
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
// import sitemap from '@astrojs/sitemap';
// Sitemap temporarily disabled — see issue tracker for v0.1.1 re-enable.
// The sitemap plugin has a compatibility issue with the current Astro 4.16
// build pipeline. Site works fine without it; search engines crawl via
// internal links. Re-enable once the plugin is patched.
import remarkGfm from 'remark-gfm';

import cloudflare from "@astrojs/cloudflare";

// https://astro.build/config
export default defineConfig({
  site: 'https://frameworks.alfaben.app',

  integrations: [
    tailwind({
      applyBaseStyles: false, // we manage base styles in global.css
    }),
    // sitemap(),
  ],

  markdown: {
    remarkPlugins: [remarkGfm],
    shikiConfig: {
      // Use a dark theme that matches the brand aesthetic
      theme: 'github-dark-default',
    },
  },

  build: {
    // Inline small CSS to avoid extra requests on small pages
    inlineStylesheets: 'auto',
  },

  // Trailing slashes consistent with how internal links are written
  trailingSlash: 'always',

  output: "hybrid",
  adapter: cloudflare()
});