import type { SourceKind } from './constants';

/*
 * Small helpers for links people paste or share into the reading log.
 * Pure functions: used in the browser (instant type guess) and on the server.
 */

/** Query parameters that only track where a link was shared from. */
const TRACKING = [
  /^utm_/i,
  /^fbclid$/i,
  /^gclid$/i,
  /^mc_(cid|eid)$/i,
  /^igshid$/i,
  /^si$/i, // YouTube & Spotify share links
  /^ref_src$/i,
];
/** x.com adds ?s=…&t=… when sharing (elsewhere `t` can be a video timestamp). */
const X_TRACKING = new Set(['s', 't']);

/**
 * "example.com/a?utm_source=x" → "https://example.com/a". Returns null for
 * anything that isn't an http(s) link.
 */
export function normaliseUrl(raw?: string | null): string | null {
  let text = (raw ?? '').trim();
  if (!text) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(text)) {
    // Bare domain ("arxiv.org/abs/…"): assume https.
    if (!/^[\w-]+(\.[\w-]+)+(\/|$|\?|#)/.test(text)) return null;
    text = `https://${text}`;
  }
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  if (!url.hostname.includes('.') && url.hostname !== 'localhost') return null;
  const isX = /(^|\.)(x|twitter)\.com$/.test(url.hostname);
  for (const key of [...url.searchParams.keys()]) {
    if (TRACKING.some((re) => re.test(key)) || (isX && X_TRACKING.has(key)))
      url.searchParams.delete(key);
  }
  return url.toString();
}

/** The first http(s) link inside shared text ("Look at this https://…"). */
export function firstUrlIn(text?: string | null): string | null {
  const m = (text ?? '').match(/https?:\/\/[^\s<>"']+/i);
  return m ? m[0].replace(/[).,;:!?]+$/, '') : null;
}

const host = (url: URL) => url.hostname.replace(/^www\./, '');

/** A sensible “Type” from the address alone. */
export function guessKind(link?: string | null): SourceKind {
  let url: URL;
  try {
    url = new URL(link ?? '');
  } catch {
    return 'article';
  }
  const h = host(url);
  const path = url.pathname.toLowerCase();
  const on = (...domains: string[]) =>
    domains.some((d) => h === d || h.endsWith(`.${d}`));

  if (
    on('youtube.com', 'youtu.be', 'vimeo.com', 'loom.com', 'ted.com') ||
    on('coursera.org', 'edx.org', 'khanacademy.org')
  )
    return path.includes('/lecture') || on('coursera.org', 'edx.org')
      ? 'lecture'
      : 'video';
  if (
    on('podcasts.apple.com', 'overcast.fm', 'pca.st', 'pocketcasts.com') ||
    (on('open.spotify.com') && /\/(episode|show)\//.test(path))
  )
    return 'podcast';
  if (
    on(
      'arxiv.org',
      'doi.org',
      'dl.acm.org',
      'ieeexplore.ieee.org',
      'sciencedirect.com',
      'link.springer.com',
      'pubmed.ncbi.nlm.nih.gov',
      'ncbi.nlm.nih.gov',
      'semanticscholar.org',
      'researchgate.net',
      'jstor.org',
      'ssrn.com',
      'openreview.net',
      'biorxiv.org',
    ) ||
    (on('nature.com') && path.startsWith('/articles/')) ||
    path.endsWith('.pdf')
  )
    return 'paper';
  if (
    on(
      'x.com',
      'twitter.com',
      'reddit.com',
      'news.ycombinator.com',
      'bsky.app',
      'threads.net',
      'linkedin.com',
      'mastodon.social',
      'stackoverflow.com',
    )
  )
    return 'post';
  if (
    h.startsWith('docs.') ||
    h.startsWith('developer.') ||
    on('developer.mozilla.org', 'readthedocs.io', 'learn.microsoft.com') ||
    /\/(docs|documentation|tutorials?|guide|reference)(\/|$)/.test(path)
  )
    return 'docs';
  return 'article';
}
