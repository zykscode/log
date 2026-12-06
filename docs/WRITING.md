# Writing guide

Everything is edited at **`/admin`** (works on phone, tablet and desktop).

## The basics

- **Drafts save automatically** every couple of seconds. Nothing is public until you press
  **Publish**.
- **Schedule** by setting *Publish date* in the future and publishing — the post appears
  on its own when the time arrives (pages refresh hourly).
- **Preview** with the 👁 button, or **Live Preview** (split screen, phone/tablet/desktop
  sizes) to watch the real page update as you type.
- **Versions**: every save is kept — open *Versions* to compare or restore an older one.
- **Visibility** (right sidebar):
  - 🌍 *Public* — everywhere (lists, feeds, search, sitemap)
  - 🔗 *Unlisted* — only people with the link
  - 🔒 *Private* — only you, in author mode. Diary entries are private by default.
- **Author mode** (admin sidebar → *View as author*, or the dashboard button): browse the
  real site with drafts, scheduled and private items visible, each with an ✎ Edit link.
  *Exit* in the floating bar returns to the public view.

## What to write where

| | Use for | Extras |
| --- | --- | --- |
| **Blog posts** | Essays, long notes | Subtitle, cover, category, tags, series + part, featured ⭐, table of contents, comments, large type, canonical URL, SEO tab |
| **Journal & diary** | Short dated entries | Type (journal/diary), mood, weather, location, listening/reading/watching, “good things” list, cover |
| **Portfolio** | Projects, case studies | Role, client, year, status, disciplines, tools, links, results (big numbers), testimonial, gallery, related posts |
| **Learn → Reading log** | One quick entry per thing you read, watched or listened to | Link, type, academic / personal, date, takeaways (one per line), course / track / book, author, time spent |
| **Learn → Courses** | School classes, online courses, certifications | Code, kind, status, school, lecturer, academic year + term, credits, dates, syllabus checklist, links, reflection, grade |
| **Learn → Learning notes** | What you learned: after a lecture, a study session, a chapter | Type, course / track / book / project, key takeaways, open questions, time spent, week, resources |
| **Learn → Books** | Your bookshelf | Author, status, rating, format, dates, pages, your take, review, highlights, textbook for a course |
| **Learn → Things I'm learning** | Skills you teach yourself (a language, an instrument, a framework) | Emoji, status, goals checklist, resources, roadmap |
| **Pages** | About, Now, Uses, Contact, Home, anything | Hero style + any mix of sections (below) |

## The learning section (`/learning`)

Everything in the admin's **Learn** group feeds one hub at `/learning`, with tabs for
**Reading log**, **Academics**, **Courses**, **Notes** and **Books**.

**The reading log (daily / weekly sources and takeaways)**

**The fast way: quick capture (`/learning/log/new`)**

A one-screen form for logging something in a few seconds. Paste the link, and the
title, author and type fill themselves in (it also tells you if you've logged that
link before). Type your takeaways, tap a course or track chip if it's for one, and
press **Save to log** (or ⌘/Ctrl + Enter). **Log another** starts a fresh form.

Ways to open it, already filled in:

- **Phone (Android):** install the site (browser menu → *Install app* / *Add to Home
  screen*). Then use **Share** in YouTube, Chrome, or any app, and pick the site. A
  long-press on the app icon also shows a *Log what you read* shortcut.
- **Computer:** drag the **📚 Log it** button from the bottom of the quick-capture
  page to your bookmarks bar. Click it on any page; text you've highlighted becomes a
  takeaway. On iPhone, add the same bookmarklet in Safari (iOS doesn't list installed
  sites in the Share menu).
- **📚 Log** in the author-mode bar, *📚 Log what you read* on the dashboard, and
  *+ Log what you read* on the learning pages.

If you're logged out, it sends you to the admin login and then back, with the
shared link kept.

**The full form**

Whenever you read an article or paper, watch a lecture or video, or listen to a
podcast, open **Learn → Reading log → Create** and fill in:

- **Title**, and the **Link** if there is one
- **Type** (article, paper, chapter, lecture / slides, video, podcast, docs, post …)
- **Academic** or **Personal / hobby**. This is set for you when you pick a school
  **Course** (academic) or a **Learning track** (personal).
- **Takeaways**, one per line. Pasted bullets (`-`, `•`, `1.`) are cleaned up.

Save, and it's in the log straight away (there are no drafts). Make an entry
*Private* to keep it to yourself.

`/learning/log` shows every entry together with your learning notes' takeaways:

- **Search box**: filters as you type, across titles, takeaways, authors, courses,
  tracks, books and tags. Every word must match, and matches are highlighted.
- **🎓 Academic / 🌱 Personal / hobby** chips, each with a count.
- **Everything / Sources / Notes**, and **Daily / Weekly** grouping. Each day or week
  shows how many sources, takeaways and minutes it holds.
- **Copy** on any day or week puts it on the clipboard as Markdown, ready for
  revision notes or a weekly review.

The filters are kept in the address (e.g. `/learning/log?q=hash&area=academic&view=day`),
so you can bookmark a search. Course and track pages list their sources too, with a
*Search in the log* link.

**Starting a school year**

1. Add each class under **Courses** with *Kind: Academic*, the same **Academic year**
   (e.g. `2026/2027`) and a **Term** (`First semester`). `/learning/academics` groups
   them by year, then term, and totals the credits.
2. Paste the outline into **Syllabus**, one topic per row. Tick *Covered* as you go; the
   progress bar fills by itself.
3. Set *Status* to **Completed** at the end and, if you like, add a **Grade**. Grades
   stay private unless you tick **Show grade publicly**.

**After every class or study session**, create a **Learning note**: pick the type
(lecture notes, study session, today I learned, summary, assignment, exam prep,
reflection), choose the **Course**, write what you learned, and add **Key takeaways**,
one per line (shown as a summary box and searchable in the reading log), **Open questions** (tick them once answered) and **Time spent**.
The note then appears on the course page, the academics study journal, the notes feed
and the study calendar. Notes also link to a **Book**, a **Learning track** or a
**Project** (Details tab).

**Books**: set *Read for a course* to list a textbook on its course page. Finished
books are grouped by the year you finished them.

**Projects I'm on**: the hub lists your Portfolio projects whose status is *Ongoing*.

**Things I'm learning**: one entry per skill, with goals to tick off and resources.
Link courses, books and notes to it and they gather on its page.

Everything here has the same drafts, autosave, visibility (public / unlisted / private),
SEO tab and Live Preview as the rest of the site. Notes are public by default; make one
*Private* to keep it to yourself.

## The editor

Type **`/`** on an empty line for the block menu, select text for the formatting bar, or
use the fixed toolbar at the top. Markdown shortcuts work: `## ` heading, `- ` list,
`1. ` numbered, `[] ` checklist, `> ` quote, `---` divider, `**bold**`, `_italic_`, `` `code` ``.

**Text**: bold, italic, underline, strikethrough, sub/superscript, inline code, alignment,
indent, links (to any URL or to your own posts/projects/pages), headings H2–H4 (they build
the table of contents), bullet / numbered / check lists, quotes, dividers.

**Aa menu** (colours & styles): ember, rust, moss, sea, plum, muted; highlighter in four
colours; small caps; handwritten; spoiler (hidden until hovered).

**Media**: drop in images (caption, *text width / wide / full bleed / floated*, click-to-zoom),
or link a card to another post/project/entry.

**Tables**: insert from the `/` menu; add rows/columns from the cell menu.

**Blocks** (`/` menu):

| Block | What it does |
| --- | --- |
| Code | Syntax-highlighted code in 28 languages, copy button |
| Callout | Note / tip / important / warning / danger / success / aside box |
| Gallery | Grid, masonry, swipeable carousel or side-by-side, with lightbox |
| Embed | Paste a YouTube, Vimeo, Spotify, SoundCloud, CodePen, CodeSandbox, Figma, Loom, Google Maps or Bandcamp link |
| Link card | A bookmark with title/description/image fetched automatically |
| Pull quote | Big quote, or giant display type |
| Poem / verse | Keeps your line breaks exactly |
| Equation | LaTeX maths (KaTeX), with caption |
| Toggle | Collapsible details |
| Button | Call-to-action link |
| Audio / video | Upload a file or paste a direct URL |

**Inline blocks** (sit inside a sentence): **footnote** (numbered automatically, listed at
the end, preview on hover), **inline equation**, **keyboard keys** (`Cmd+Shift+P`).

## Writing check (spelling, grammar, readability)

Under every main editor there's a **✍️ Writing check** panel:

- **Check spelling & grammar** checks the title, subtitle, excerpt and text together
  (powered by LanguageTool). Each suggestion shows the sentence it's in; click a
  suggestion to apply it, **Show** to jump to it in the editor, **Ignore**, or
  **Add to dictionary** for names and words you use on purpose (your personal
  dictionary is on your author profile and can be edited there).
- **Picky** also flags style: wordiness, clichés, weak phrasing.
- **Language**: English (UK, US, Canada, Australia, NZ, South Africa) or automatic.
- **Readability** (instant, on your device): readability score, grade level, words,
  reading time, average sentence length, plus lists of long sentences, passive voice,
  adverbs, filler words and repeated words.
- Your browser also underlines misspellings as you type (in the chosen language).

Text you check is sent to LanguageTool's servers. To keep it fully private, run your
own LanguageTool server and set `LANGUAGETOOL_URL`.

## Building pages

A page has a **hero** (giant title, split with image, minimal or none — use `|` in the
heading for a line break) and **sections**, in any order:

Rich text · Giant text · Image/video · Gallery · Call to action · Posts list (latest,
featured, by category/tag/series, or hand-picked; list, grid, compact or feature cards) ·
Projects grid · Journal/diary feed · Timeline / CV · Stats (live counts or your own) ·
Quote · Accordion / FAQ · Link list · Embed · Columns · Contact form · Tag cloud · Spacer.

The page with slug **`home`** is the home page. Any page with slug `x` lives at `/x`;
tick *List in the big menu* to add it to the ☰ menu.

## Site settings

*Settings → Site settings*: name, header wordmark, tagline, description, avatar, default
share image, menu items (and which show in the header), social links, the “Currently…”
status line, an announcement bar, footer note, posts per page, and comments (Giscus).

## SEO & the installable app

*Settings → Site settings → SEO & app*: site language, your X/Twitter handle (credited
on share cards), Google/Bing/Yandex verification codes, an option to ask AI crawlers
not to use the site, and the name shown when the site is installed as an app.

Every post, entry, project and page also has an **SEO & sharing** tab (custom title,
description, share image, or hide from search engines). Everything else is automatic:
canonical URLs, Open Graph and Twitter cards, structured data (articles, breadcrumbs,
site search, your profile), sitemap with images, RSS, robots.txt, and generated share
images when a page has none.

**Offline & install**: readers can install the site (phone home screen or desktop),
read recently visited pages offline, and use **Save for offline** on any post, entry or
project.

## Inbox

Messages from contact forms land in **Inbox** — mark them read, replied or archived.

## Tips

- Leave *Excerpt* empty and the first lines are used automatically.
- Leave the slug empty and it is made from the title (or the date, for entries).
- Reading time and word count update on every save.
- Changed a URL? Add a **Redirect** (Settings → Redirects) so old links keep working.
