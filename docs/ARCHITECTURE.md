# Architecture & decisions

## Goals

A personal site that is a blog, journal, online diary, archive and portfolio; very
flexible to edit with rich text; room to grow; and as close to $0/month as possible —
while keeping the original Zykson look (Whyte Inktrap, giant uppercase type, warm greys,
ember red, plum frame, dotted black panel with the animated ZYK trails, roman-numeral menu).

## CMS choice: Payload 3, inside the app

| Option | Why not (for this site) |
| --- | --- |
| Hygraph (previous) | SaaS quotas, limited rich text, content lives with a vendor |
| Sanity | Excellent editor, but hosted content lake + account/quotas; private diary needs a private dataset |
| Notion as CMS | Great editor, but API rate limits, expiring image URLs, fragile rendering |
| Git/Markdown (Keystatic, Tina, Decap) | Free, but every save is a commit + redeploy; private entries would sit in the repo; weaker rich text |
| **Payload 3** ✅ | Open source, runs inside this Next.js app, owned database, Lexical editor with custom blocks, drafts/versions/autosave/live preview, real access control (private diary), auth, uploads, migrations — no per-seat or per-request pricing |

## How it fits together

```
app/
  (frontend)/        public site (root layout = Shell: header, dotted panel, menu, footer)
  (payload)/         Payload admin (/admin) + REST API (/api)
  global-not-found   404 for URLs no route matches
payload.config.ts    collections, globals, plugins, storage, database
payload/             schema: collections, blocks (rich + layout), editor configs, hooks, access
lib/queries.ts       every read the site does (visibility rules live here)
lib/viewer.ts        author mode = Next draft mode + valid Payload session
components/          site chrome, cards, rich-text renderer, page-builder sections
```

- **Rendering**: pages are statically generated (ISR, 1 h fallback). Publishing,
  unpublishing or deleting runs a Payload hook that calls `revalidatePath('/', 'layout')`,
  so the next visit to any page regenerates it. Scheduled posts appear within the hour.
- **Visibility**: enforced twice — in Payload access control (REST API never returns drafts,
  private or not-yet-published docs to anonymous users) and in `lib/queries.ts` (lists hide
  unlisted items; direct links allow them).
- **Author mode**: `/next/author` (and the admin Preview / Live Preview) verifies the Payload
  login, then enables Next.js draft mode; pages then read drafts and private docs.
- **Rich text**: Lexical JSON rendered on the server with custom converters
  (`components/rich-text`). Code is highlighted with Shiki and maths with KaTeX at render
  time — no client JS for either. Headings get anchors for the TOC; footnotes are collected.
- **Images**: Payload generates WebP sizes (480/960/1600/2400 + a 1200×630 share crop) and a
  blur placeholder on upload; `MediaImage` serves them with `srcset` — no paid image
  optimisation needed.
- **Search**: a plain-text copy of each document is stored on save (`searchText`) and
  queried with SQL `LIKE`, ranked by title matches — fine for thousands of entries.
- **Feeds/SEO**: RSS with full HTML content, sitemap, robots, canonical URLs, JSON-LD,
  generated Open Graph images (`/next/og`) when a page has no image.

- **Learning section**: four collections in the admin's *Learn* group: `courses`,
  `notes` (the learning journal), `books` and `tracks` (things I'm learning). Notes,
  books and courses point at each other through relationship fields; `join` fields show
  the reverse lists in the admin (a course's notes and textbooks). Reads live in
  `lib/learning.ts` with the same visibility rules as `lib/queries.ts`. Because the Local
  API runs with full access, every frontend query passes `joins: false`, and linked docs
  are filtered with `shown()` so a public note never reveals a private course. A
  course's grade has field-level read access (hidden from the public API unless
  *Show grade publicly*), and `lib/learning.ts` strips it the same way for pages.
  Routes: `app/(frontend)/learning`; cards in `components/learning`. Notes are part of
  search, tags, the archive, the sitemap, `/feed.xml` and `/learning/feed.xml`.

- **Reading log**: `sources` is a light collection with no drafts. Visitors can read
  everything that isn't *private*, through `visibleOrAuthor`. A `beforeChange` hook
  (`payload/hooks/learning.ts`) sets `area` (academic / personal) from the linked
  course or track, and the same hook runs on notes. `getLearningLog()` merges sources and
  notes into one `LogItem[]`. Day keys are computed on the server in the site time
  zone, and takeaways come from a textarea split one per line by `takeawayLines()`.
  `/learning/log` is a static page. `components/learning/ReadingLog.tsx` searches,
  filters and groups that list in the browser. Its state is kept in the URL query,
  read through `useSyncExternalStore` (server snapshot `''`, so hydration matches)
  and written with `history.replaceState`. Sources also appear in site search; a
  result opens the log filtered to its title.

- **Quick capture** (`/learning/log/new`): a dynamic, noindex page that checks the
  Payload session itself and redirects to the admin login otherwise. It saves through
  a server action (`actions.ts`), which checks the session again, validates every
  field and creates the doc with `overrideAccess: false`. The PWA manifest's
  `share_target` (GET `title`/`text`/`url`) and the bookmarklet (`url`/`title`/`sel`)
  open it filled in, and the service worker never caches it. Links are cleaned by
  `lib/links.ts`, which drops tracking parameters and guesses the type; pure
  functions, shared with the browser. Titles come from `lib/link-preview.ts`:
  oEmbed for YouTube, Vimeo and Spotify, otherwise the page's
  `citation_*`/Open Graph/`<title>` tags. That lookup runs only for the logged-in
  author (page render, or `GET /next/link`), refuses private, loopback and
  link-local addresses on every redirect hop, times out after 5 s and reads at most
  400 KB. The save action relies on Payload's CSRF check, so the request's `Origin`
  must match `NEXT_PUBLIC_SERVER_URL`, the same rule the admin follows.

- **Writing check**: a Lexical editor feature (`payload/editor/writing-check`) renders a
  panel under the editor; it posts plain text to `/api/writing-check`
  (`payload/endpoints/writingCheck.ts`, logged-in authors only), which proxies to
  LanguageTool in ≤18 KB chunks and filters words from the author's personal dictionary.
  Fixes are applied straight into the Lexical text nodes. Readability is computed in the
  browser (`analyze.ts`).
- **PWA / offline**: `app/manifest.ts` (from Site settings, with shortcuts and maskable
  icons) and a hand-written service worker (`public/sw.js`): network-first pages with a
  4 s fallback to the saved/recent copy, cache-first hashed assets, stale-while-revalidate
  images, and `/offline` as the last resort. Admin, API, author mode and any
  `private`/`no-store` response are never cached. `components/site/Pwa.tsx` registers it
  (production only) and provides the offline toast, install button and Save for offline.
- **SEO**: `lib/metadata.ts` (canonical, robots directives, Open Graph incl. article
  tags, Twitter cards, verification, Apple/PWA meta) and `lib/jsonld.tsx` (escaped
  JSON-LD: WebSite + SearchAction, Person, BlogPosting, CreativeWork, About/Contact page,
  CollectionPage + ItemList, BreadcrumbList). Lists add `rel=prev/next`. `app/robots.ts`
  can opt out of AI crawlers; the sitemap includes images; publishing pings IndexNow when
  `INDEXNOW_KEY` is set.

## Cost

| Piece | Service | Free tier |
| --- | --- | --- |
| Hosting | Vercel Hobby | personal, non-commercial use |
| Database | Turso (libSQL) | several GB, generous reads |
| Media | Vercel Blob or Cloudflare R2 | R2: 10 GB, zero egress |
| Comments | Giscus | free (GitHub Discussions) |
| Analytics | Vercel Analytics | Hobby allowance |

Only a domain name costs money (optional).

## Extending

- **New content type** (bookshelf, photos, links…): add a collection in
  `payload/collections`, register it in `payload.config.ts`, add queries + a route.
- **New page section**: add a block to `payload/blocks/layout.ts` and a case in
  `components/blocks/RenderBlocks.tsx` — then it is available on every page.
- **New rich-text block**: add it to `payload/blocks/rich.ts`, list it in
  `payload/editor/full.ts`, render it in `components/rich-text/RichText.tsx`
  (and give it an HTML fallback in `lib/feed.ts` for RSS).
- Then `pnpm generate:types` and `pnpm migrate:create <name>`.

Possible next steps: newsletter (Buttondown/Resend free tiers), view counts, photo
collection with EXIF, a “learning” page-builder section for the home page, multilingual (Payload localization), email notifications
for contact messages.
