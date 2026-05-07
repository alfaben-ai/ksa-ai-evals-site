# ksa-ai-evals-site

The web presentation of the [ksa-ai-evals](https://github.com/alfaben-ai/ksa-ai-evals) corpus and library, deployed at **[frameworks.alfaben.app](https://frameworks.alfaben.app)**.

This repo contains the website only. The corpus content (markdown files), the evaluation library (Python), and the LLM checks all live in the main `ksa-ai-evals` repo. This repo consumes them as a git submodule.

## What this is

A static site, built with [Astro](https://astro.build) and deployed on Cloudflare Pages. It renders:

- The full corpus as navigable web pages (one per provision, organised by framework)
- A pre-rendered evaluation demo from a real smoke test run
- Install instructions for the Python library
- About / project background

## What this isn't

Not a backend. v0.1 doesn't run live evaluations against user-submitted artifacts — that's planned for v0.2 with proper cost controls and abuse protection. v0.1 is a content site plus a static demo.

## Setup

Requires Node.js 20+ and npm.

```bash
# Clone with submodule (the corpus lives in a submodule)
git clone --recurse-submodules https://github.com/alfaben-ai/ksa-ai-evals-site.git
cd ksa-ai-evals-site

# If you cloned without --recurse-submodules:
git submodule update --init --recursive

# Install dependencies
npm install

# Run dev server (auto-reloads on corpus or code changes)
npm run dev
# Site available at http://localhost:4321

# Build for production
npm run build
# Output in ./dist
```

## How the corpus integration works

The corpus markdown files are not duplicated into this repo. Instead:

1. The `ksa-ai-evals` repo is a git submodule under `corpus-source/`
2. The pre-build script `scripts/sync-corpus.mjs` mirrors the corpus markdown files from the submodule into `src/content/provisions/` (which is gitignored)
3. Astro's content collections then read from `src/content/provisions/` like any other content directory

This means:

- **The submodule is the single source of truth.** Corpus edits happen in the `ksa-ai-evals` repo, not here.
- **To deploy a corpus update:** push to `ksa-ai-evals`, then in this repo bump the submodule pointer (`cd corpus-source && git pull`, then `cd .. && git add corpus-source && git commit`). The next deploy will pick up the new corpus.
- **CI builds work the same way:** the build runs `git submodule update --init` first, then `npm install`, then `npm run build`.

## Updating the corpus version pinned by the site

```bash
cd corpus-source
git fetch origin
git checkout main           # or git checkout v0.1.1, etc.
cd ..
git add corpus-source
git commit -m "Bump corpus to <version-or-commit>"
git push
```

Cloudflare Pages auto-deploys on push to `main`.

## Project structure

```
ksa-ai-evals-site/
├── corpus-source/          ← git submodule pointing at alfaben-ai/ksa-ai-evals
├── public/                 ← static assets (favicon, OG image)
├── scripts/
│   └── sync-corpus.mjs    ← mirrors corpus from submodule into src/content/
├── src/
│   ├── components/        ← reusable UI bits (Header, Footer, Logo, badges)
│   ├── content/
│   │   ├── config.ts      ← Zod schema for corpus frontmatter validation
│   │   └── provisions/    ← gitignored — populated by sync-corpus.mjs
│   ├── layouts/
│   │   ├── Base.astro     ← page shell (header, footer, SEO meta)
│   │   └── Provision.astro← single-provision page layout
│   ├── pages/
│   │   ├── index.astro    ← homepage
│   │   ├── pdpl/          ← framework index + dynamic provision pages
│   │   ├── sdaia-ai/
│   │   ├── nca/
│   │   ├── demo.astro     ← pre-rendered evaluation report
│   │   ├── install.astro  ← how to use the library
│   │   └── about.astro    ← project background
│   └── styles/
│       └── global.css     ← base styles + brand tokens
├── astro.config.mjs
├── tailwind.config.mjs    ← brand colors, severity palette
├── tsconfig.json
└── package.json
```

## Brand tokens

Brand colors and typography are defined in `tailwind.config.mjs`:

- **Background:** `#0a0a0a` (deep black)
- **Brand emerald:** `#1ee882` (alfaben primary)
- **Severity:** red `#ef4444`, amber `#f59e0b`, green `#1ee882`
- **Framework dots:** PDPL blue `#60a5fa`, SDAIA green `#1ee882`, NCA amber `#f59e0b`

These match the visual register of `alfaben.app` and `sentinel.alfaben.app`.

## Open Graph image

`public/og-default.svg` is the default social card. SVG OG images work on most modern platforms (LinkedIn, X, Slack, Discord) but a few legacy contexts still expect PNG. To rasterise:

```bash
# Using ImageMagick:
convert -density 300 public/og-default.svg public/og-default.png

# Or using rsvg-convert:
rsvg-convert -w 1200 -h 630 public/og-default.svg -o public/og-default.png
```

Then update the default `ogImage` in `src/layouts/Base.astro` to `/og-default.png`.

## Logo replacement

`src/components/Logo.astro` is currently a placeholder SVG approximating the alfaben mark. When the official logo asset is available, replace the SVG content with the official version, keeping the same dimensions (28px height, scales to set width).

## Deployment

Deployed via Cloudflare Pages, connected to this GitHub repo, configured to:

- **Framework preset:** Astro
- **Build command:** `npm run build`
- **Build output:** `dist`
- **Root directory:** `/` (default)

Submodule fetching is handled automatically by Cloudflare Pages when the `git submodule update --init` step runs as part of the build.

The custom domain `frameworks.alfaben.app` is configured in Cloudflare Pages → Custom domains. SSL is automatic.

## Local development workflow

```bash
# In the corpus repo (ksa-ai-evals)
# Make a corpus change, commit it locally

# In the site repo (this one)
cd corpus-source
git checkout main
git pull
cd ..
npm run dev
# Refresh browser to see corpus changes immediately
```

For a true local-only development loop without pushing to the corpus repo, you can also work directly in `corpus-source/ksa_ai_evals/corpus/` files temporarily — the sync script picks them up. Just remember to commit those changes in the corpus repo and bump the submodule pointer before pushing this site.

## Contributing

Site bugs and design issues: open an issue here. Corpus content corrections: open an issue in [alfaben-ai/ksa-ai-evals](https://github.com/alfaben-ai/ksa-ai-evals/issues) instead — that's where the canonical content lives.

## License

Apache 2.0 — same as the corpus and library.
