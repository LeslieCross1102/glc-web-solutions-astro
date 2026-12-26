This is an EmDash site -- a CMS built on Astro with a full admin UI.

## Commands

```bash
pnpm dev              # Start the Astro dev server
npx emdash types      # Regenerate TypeScript types from a running site
```

The admin UI is at `http://localhost:4321/_emdash/admin`.

## Key Files

| File                     | Purpose                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------- |
| `astro.config.mjs`       | Astro config with `emdash()` integration, database, and storage                    |
| `src/live.config.ts`     | EmDash loader registration (boilerplate -- don't modify)                           |
| `seed/seed.json`         | Schema definition + demo content (collections, fields, taxonomies, menus, widgets) |
| `emdash-env.d.ts`        | Generated types for collections (auto-regenerated on dev server start)             |
| `src/layouts/Base.astro` | Base layout with EmDash wiring (menus, search, page contributions)                 |
| `src/pages/`             | Astro pages -- all server-rendered                                                 |

## Skills

Agent skills are in `.agents/skills/`. Load them when working on specific tasks:

- **building-emdash-site** -- Querying content, rendering Portable Text, schema design, seed files, site features (menus, widgets, search, SEO, comments, bylines). Start here.
- **creating-plugins** -- Building EmDash plugins with hooks, storage, admin UI, API routes, and Portable Text block types.
- **emdash-cli** -- CLI commands for content management, seeding, type generation, and visual editing flow.

## Documentation

The EmDash docs are available as an MCP server at `https://docs.emdashcms.com/mcp`. When you need to verify an API, hook, config option, field type, or pattern, call `search_docs` against the live documentation rather than relying on training-data recall. The docs reflect current behaviour; assumptions may not.

This template ships with `.mcp.json`, `.cursor/mcp.json`, and `.vscode/mcp.json` so Claude Code, Cursor, and VS Code auto-discover the docs server. Other tools (OpenCode, Windsurf, etc.) need a manual one-time setup -- see [docs.emdashcms.com/docs-mcp](https://docs.emdashcms.com/docs-mcp).

## Rules

- All content pages must be server-rendered (`output: "server"`). No `getStaticPaths()` for CMS content.
- Image fields are objects (`{ src, alt }`), not strings. Use `<Image image={...} />` from `"emdash/ui"`.
- `entry.id` is the slug (for URLs). `entry.data.id` is the database ULID (for API calls like `getEntryTerms`).
- When Astro's cache is enabled, pass content-query hints to `Astro.cache.set(cacheHint)`. Use the `WithCacheHint` variants for site settings, menus, taxonomies, and widget areas rendered by cached routes.
- Taxonomy names in queries must match the seed's `"name"` field exactly (e.g., `"category"` not `"categories"`).

## This site

GLC Web Solutions is Gareth Cross’s small-business website practice. The public site is a WordPress-to-EmDash migration: most marketing pages, location pages, case studies and older articles still render from `content/rendered/*.html` (generated copies live in `public/glc/rendered/`). Newer blog posts render from EmDash Portable Text. Local preview is `http://localhost:4330`. The live site is `https://glcwebsolutions.co.uk`.

Public URLs use root permalinks (`/about/`, `/costs/`, `/website-design-for-dog-walkers/`), not `/posts/` or `/pages/`. Keep Google Tag Manager `GTM-KBQ4MWLV`.

## Pages

| Page | Path | What it shows |
| --- | --- | --- |
| Home | `/` | Offer, services, work carousel, FAQs |
| Services | `/services/` | The four services and local hubs |
| Costs | `/costs/` | Published package prices |
| Case studies | `/website-design-for-…/` | Client work |
| Location hubs | `/services/website-design-and-development-services-in-gravesend/` and the other main areas | Local landings |
| Blog | `/all-posts/` and `/<slug>/` | Articles |
| Contact | `/contacts/` | Form, phone, WhatsApp |

## Schema

- `posts`: `title`, `featured_image`, `content` (Portable Text), `excerpt`.
- `pages`: `title`, `content`. Many pages have empty bodies because the rendered HTML supplies the layout.
- Taxonomies: `category`, `tag`.
- Header and footer chrome live in `src/components/glc/chrome.ts`.

## Visual character

Body and headings use **IBM Plex Sans** (`--font-body` / `--font-heading` in `astro.config.mjs` and `src/styles/theme.css`). Code uses **IBM Plex Mono**. The live marketing CSS also loads Inter and Plus Jakarta Sans for the migrated WordPress layouts.

The brand colour is teal `#0f766e` (`--color-brand` in `theme.css`, `--glc-primary` in the GLC design system). Surfaces are off-white and deep teal. Do not restyle this site as the starter blog.

Override tokens in `src/styles/theme.css`. Edit migrated page HTML in `content/rendered/`, then run `npm run optimise`. Do not hand-edit `public/glc/rendered/`.

## What not to do

- Do not invent reviews, results, client names, prices or qualifications.
- Do not add a second accent colour that fights the teal brand.
- Do not flatten case-study or location layouts into a generic blog article.
- Do not deploy, commit, or sync live content unless Gareth asks.
