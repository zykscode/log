import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import {
  type BookOption,
  type CourseOption,
  QuickLog,
  type TrackOption,
} from '@/components/learning/QuickLog';
import { Container } from '@/components/ui/Primitives';
import { lookupLink } from '@/lib/link-preview';
import { firstUrlIn, guessKind, normaliseUrl } from '@/lib/links';
import { getPayloadClient } from '@/lib/payload';
import { dayKey } from '@/lib/utils';

import { saveSource } from './actions';

export const metadata: Metadata = {
  title: 'Log what you read',
  robots: { index: false, follow: false },
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const one = (v: string | string[] | undefined, max: number) =>
  (Array.isArray(v) ? v[0] : (v ?? '')).slice(0, max);

const ACTIVE_TRACK = new Set(['learning', 'exploring', 'practising']);

/**
 * Quick capture for the reading log. Opened from the phone's share sheet
 * (the installed app is a share target), the bookmarklet, or directly.
 * Shared links arrive as ?url=&title=&text= (and ?sel= from the bookmarklet).
 */
export default async function QuickLogPage({ searchParams }: Props) {
  const sp = await searchParams;
  const shared = {
    url: one(sp.url, 2000),
    title: one(sp.title, 300).trim(),
    text: one(sp.text, 5000).trim(),
    sel: one(sp.sel, 5000).trim(),
  };

  const payload = await getPayloadClient();
  const { user } = await payload
    .auth({ headers: await headers() })
    .catch(() => ({ user: null }));
  if (!user) {
    const qs = new URLSearchParams(
      Object.entries(shared).filter(([, v]) => v),
    ).toString();
    redirect(
      `/admin/login?redirect=${encodeURIComponent(`/learning/log/new${qs ? `?${qs}` : ''}`)}`,
    );
  }

  // Share sheets put the link in `url`, or inside `text` (most Android
  // apps), sometimes with a sentence around it.
  const linkInText = firstUrlIn(shared.text);
  const url = normaliseUrl(shared.url || linkInText) ?? '';
  const leftover = (
    linkInText ? shared.text.replace(linkInText, '') : shared.text
  )
    .replace(/\s+/g, ' ')
    .trim();
  let title = shared.title || '';
  let takeaways = shared.sel;
  if (leftover && leftover !== title) {
    if (!title) title = leftover.slice(0, 200);
    else takeaways = [takeaways, leftover].filter(Boolean).join('\n');
  }

  const [info, existing, courses, tracks, books] = await Promise.all([
    url ? lookupLink(url) : null,
    url
      ? payload.find({
          collection: 'sources',
          depth: 0,
          limit: 1,
          sort: '-publishedAt',
          select: { title: true, publishedAt: true },
          where: { url: { equals: url } },
        })
      : null,
    payload.find({
      collection: 'courses',
      draft: true,
      depth: 0,
      joins: false,
      pagination: false,
      sort: '-startDate',
      select: { title: true, code: true, kind: true, status: true },
    }),
    payload.find({
      collection: 'tracks',
      draft: true,
      depth: 0,
      joins: false,
      pagination: false,
      sort: 'sortOrder',
      select: { title: true, emoji: true, status: true },
    }),
    payload.find({
      collection: 'books',
      draft: true,
      depth: 0,
      joins: false,
      limit: 200,
      sort: '-updatedAt',
      select: { title: true, status: true },
    }),
  ]);

  const courseOptions: CourseOption[] = courses.docs
    .map((c) => ({
      id: c.id,
      label: c.code || c.title,
      title: c.title,
      kind: c.kind ?? null,
      active: c.status === 'in-progress',
    }))
    .sort((a, b) => Number(b.active) - Number(a.active));
  const trackOptions: TrackOption[] = tracks.docs.map((t) => ({
    id: t.id,
    label: `${t.emoji || '✳'} ${t.title}`,
    active: ACTIVE_TRACK.has(t.status ?? ''),
  }));
  const bookOptions: BookOption[] = books.docs
    .map((b) => ({ id: b.id, label: b.title, reading: b.status === 'reading' }))
    .sort((a, b) => Number(b.reading) - Number(a.reading));

  const seen = existing?.docs[0];

  return (
    <Container size="narrow" className="pb-24 pt-8 md:pt-12">
      <QuickLog
        save={saveSource}
        today={dayKey()}
        initial={{
          url,
          title: title || info?.title || '',
          author: info?.author ?? '',
          kind: info?.kind ?? guessKind(url),
          takeaways,
        }}
        existing={
          seen ? { title: seen.title, day: dayKey(seen.publishedAt) } : null
        }
        courses={courseOptions}
        tracks={trackOptions}
        books={bookOptions}
      />
    </Container>
  );
}
