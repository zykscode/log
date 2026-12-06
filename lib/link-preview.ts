import 'server-only';

import { lookup } from 'node:dns/promises';
import { BlockList, isIP } from 'node:net';

import type { SourceKind } from './constants';
import { guessKind, normaliseUrl } from './links';

/*
 * Reads a page's title and author so a pasted or shared link fills the form
 * by itself. Only ever called for the logged-in author, and still careful:
 * public http(s) addresses only (every redirect is checked again), a short
 * timeout, and at most a few hundred KB read.
 */

export type LinkInfo = {
  url: string;
  title?: string;
  author?: string;
  kind: SourceKind;
};

const TIMEOUT_MS = 5000;
const MAX_BYTES = 400_000;
const MAX_REDIRECTS = 4;
const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (compatible; ReadingLogPreview/1.0)',
  Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5',
  'Accept-Language': 'en;q=0.9',
};

/** Loopback, private, link-local, carrier-grade NAT, multicast, reserved. */
const PRIVATE = new BlockList();
for (const [net, bits] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['224.0.0.0', 3],
] as const)
  PRIVATE.addSubnet(net, bits, 'ipv4');
for (const [net, bits] of [
  ['::', 128],
  ['::1', 128],
  ['fc00::', 7],
  ['fe80::', 10],
  ['ff00::', 8],
] as const)
  PRIVATE.addSubnet(net, bits, 'ipv6');

function isPrivateAddress(address: string) {
  const mapped = address.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i)?.[1];
  if (mapped) return PRIVATE.check(mapped, 'ipv4');
  const family = isIP(address);
  if (!family) return true;
  return PRIVATE.check(address, family === 6 ? 'ipv6' : 'ipv4');
}

async function isPublicHost(hostname: string) {
  const name = hostname.replace(/^\[|\]$/g, '');
  if (name === 'localhost' || name.endsWith('.localhost')) return false;
  if (isIP(name)) return !isPrivateAddress(name);
  try {
    const addresses = await lookup(name, { all: true, verbatim: true });
    return (
      addresses.length > 0 &&
      addresses.every((a) => !isPrivateAddress(a.address))
    );
  } catch {
    return false;
  }
}

/** Follows redirects by hand so every hop is checked. */
async function safeFetch(start: string, signal: AbortSignal) {
  let url = start;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const parsed = new URL(url);
    if (!/^https?:$/.test(parsed.protocol)) return null;
    if (!(await isPublicHost(parsed.hostname))) return null;
    const res = await fetch(url, {
      headers: HEADERS,
      redirect: 'manual',
      signal,
      cache: 'no-store',
    });
    const location = res.headers.get('location');
    if (res.status >= 300 && res.status < 400 && location) {
      await res.body?.cancel();
      url = new URL(location, url).toString();
      continue;
    }
    return { res, url };
  }
  return null;
}

async function readText(res: Response, limit: number) {
  const reader = res.body?.getReader();
  if (!reader) return '';
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (size < limit) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.byteLength;
  }
  await reader.cancel().catch(() => undefined);
  return new TextDecoder().decode(Buffer.concat(chunks).subarray(0, limit));
}

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  hellip: '…',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
};

function decode(text: string) {
  return text
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code: string) => {
      if (code[0] === '#') {
        const n =
          code[1] === 'x' || code[1] === 'X'
            ? parseInt(code.slice(2), 16)
            : parseInt(code.slice(1), 10);
        return Number.isFinite(n) && n > 0 && n < 0x110000
          ? String.fromCodePoint(n)
          : m;
      }
      return ENTITIES[code.toLowerCase()] ?? m;
    })
    .replace(/\s+/g, ' ')
    .trim();
}

function parseHtml(html: string) {
  const meta = new Map<string, string>();
  for (const tag of html.match(/<meta\s[^>]*>/gi) ?? []) {
    const attr = (name: string) =>
      tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'));
    const key = attr('property') ?? attr('name') ?? attr('itemprop');
    const content = attr('content');
    if (!key || !content) continue;
    const k = (key[2] ?? key[3] ?? '').toLowerCase();
    const v = decode(content[2] ?? content[3] ?? '');
    if (k && v && !meta.has(k)) meta.set(k, v);
  }
  const titleTag = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1];
  const title =
    meta.get('citation_title') ??
    meta.get('og:title') ??
    meta.get('twitter:title') ??
    (titleTag ? decode(titleTag) : undefined);
  const author = [
    meta.get('citation_author'),
    meta.get('author'),
    meta.get('article:author'),
    meta.get('twitter:creator'),
  ].find((a) => a && !/^https?:\/\//.test(a));
  const site = meta.get('og:site_name') ?? meta.get('application-name');
  const ogType = meta.get('og:type') ?? '';
  return { title, author, site, ogType, scholarly: meta.has('citation_title') };
}

/** Video and podcast hosts answer oEmbed with a clean title and channel. */
const OEMBED: [RegExp, string][] = [
  [
    /(^|\.)(youtube\.com|youtu\.be)$/,
    'https://www.youtube.com/oembed?format=json&url=',
  ],
  [/(^|\.)vimeo\.com$/, 'https://vimeo.com/api/oembed.json?url='],
  [/(^|\.)open\.spotify\.com$/, 'https://open.spotify.com/oembed?url='],
];

async function fromOEmbed(url: URL, signal: AbortSignal) {
  const endpoint = OEMBED.find(([re]) => re.test(url.hostname))?.[1];
  if (!endpoint) return null;
  const res = await fetch(endpoint + encodeURIComponent(url.toString()), {
    headers: HEADERS,
    signal,
    cache: 'no-store',
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { title?: string; author_name?: string };
  return data.title
    ? { title: data.title.trim(), author: data.author_name?.trim() }
    : null;
}

const clip = (s: string | undefined, n: number) =>
  s ? (s.length > n ? `${s.slice(0, n - 1)}…` : s) : undefined;

export async function lookupLink(raw: string): Promise<LinkInfo | null> {
  const url = normaliseUrl(raw);
  if (!url) return null;
  const parsed = new URL(url);
  const info: LinkInfo = { url, kind: guessKind(url) };
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  try {
    const embedded = await fromOEmbed(parsed, signal).catch(() => null);
    if (embedded) {
      return {
        ...info,
        title: clip(embedded.title, 200),
        author: clip(embedded.author, 120),
      };
    }
    const fetched = await safeFetch(url, signal);
    if (!fetched || !fetched.res.ok) return info;
    const type = fetched.res.headers.get('content-type') ?? '';
    if (/application\/pdf/i.test(type)) {
      await fetched.res.body?.cancel();
      const file = decodeURIComponent(
        new URL(fetched.url).pathname.split('/').pop() ?? '',
      ).replace(/\.pdf$/i, '');
      return { ...info, kind: 'paper', title: clip(file || undefined, 200) };
    }
    if (!/html/i.test(type)) {
      await fetched.res.body?.cancel();
      return info;
    }
    const page = parseHtml(await readText(fetched.res, MAX_BYTES));
    let kind = info.kind;
    if (kind === 'article') {
      if (page.scholarly) kind = 'paper';
      else if (page.ogType.startsWith('video')) kind = 'video';
    }
    return {
      ...info,
      kind,
      title: clip(page.title, 200),
      author: clip(
        [...new Set([page.author, page.site].filter(Boolean))].join(' · ') ||
          undefined,
        120,
      ),
    };
  } catch {
    return info;
  }
}
