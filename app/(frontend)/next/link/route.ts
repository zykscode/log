import { NextResponse } from 'next/server';

import { lookupLink } from '@/lib/link-preview';
import { normaliseUrl } from '@/lib/links';
import { getPayloadClient } from '@/lib/payload';
import { dayKey } from '@/lib/utils';

const NO_STORE = { 'Cache-Control': 'private, no-store' };

/**
 * Title / author / type for a link pasted into the quick-add form, and
 * whether it is already in the reading log. Logged-in author only.
 */
export async function GET(req: Request) {
  const payload = await getPayloadClient();
  const { user } = await payload
    .auth({ headers: req.headers })
    .catch(() => ({ user: null }));
  if (!user)
    return NextResponse.json(
      { error: 'Not logged in' },
      { status: 401, headers: NO_STORE },
    );

  const raw = new URL(req.url).searchParams.get('url') ?? '';
  const url = normaliseUrl(raw.slice(0, 2000));
  if (!url)
    return NextResponse.json(
      { error: 'Not a web link' },
      { status: 400, headers: NO_STORE },
    );

  const [info, existing] = await Promise.all([
    lookupLink(url),
    payload.find({
      collection: 'sources',
      depth: 0,
      limit: 1,
      sort: '-publishedAt',
      select: { title: true, publishedAt: true },
      where: { url: { in: [...new Set([url, raw.trim()])] } },
    }),
  ]);
  const seen = existing.docs[0];
  return NextResponse.json(
    {
      ...info,
      existing: seen
        ? { id: seen.id, title: seen.title, day: dayKey(seen.publishedAt) }
        : null,
    },
    { headers: NO_STORE },
  );
}
