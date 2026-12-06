'use server';

import { headers } from 'next/headers';

import {
  LEARNING_AREAS,
  type LearningArea,
  SOURCE_KINDS,
  type SourceKind,
} from '@/lib/constants';
import { normaliseUrl } from '@/lib/links';
import { getPayloadClient } from '@/lib/payload';
import { dayKey } from '@/lib/utils';

export type SaveState =
  | { status: 'idle' }
  | { status: 'error'; message: string }
  | {
      status: 'saved';
      id: number;
      title: string;
      area: LearningArea;
      day: string;
    };

const text = (fd: FormData, key: string, max: number) =>
  String(fd.get(key) ?? '')
    .trim()
    .slice(0, max);

const idOf = (fd: FormData, key: string) => {
  const n = Number(fd.get(key));
  return Number.isInteger(n) && n > 0 ? n : null;
};

/** Quick-add form → a new reading-log entry. Server actions are public
 *  endpoints, so the login is checked here, not just on the page. */
export async function saveSource(
  _prev: SaveState,
  fd: FormData,
): Promise<SaveState> {
  const payload = await getPayloadClient();
  const { user } = await payload
    .auth({ headers: await headers() })
    .catch(() => ({ user: null }));
  if (!user)
    return {
      status: 'error',
      message:
        'You’ve been logged out. Log in again in another tab, then save.',
    };

  const title = text(fd, 'title', 300);
  if (!title) return { status: 'error', message: 'Give it a title.' };

  const rawUrl = text(fd, 'url', 2000);
  const url = rawUrl ? normaliseUrl(rawUrl) : null;
  if (rawUrl && !url)
    return {
      status: 'error',
      message: 'That link doesn’t look right. It should start with https://',
    };

  const kindValue = String(fd.get('kind'));
  const kind: SourceKind =
    SOURCE_KINDS.find((k) => k.value === kindValue)?.value ?? 'article';
  const areaValue = String(fd.get('area'));
  const area: LearningArea =
    LEARNING_AREAS.find((a) => a.value === areaValue)?.value ?? 'academic';

  // Today keeps the current time (so entries sort in the order you log
  // them); an earlier day is stored at midday, safely inside that date.
  const date = text(fd, 'date', 10);
  const today = dayKey();
  const publishedAt =
    /^\d{4}-\d{2}-\d{2}$/.test(date) && date < today
      ? `${date}T12:00:00.000Z`
      : new Date().toISOString();

  const minutes = Number(fd.get('minutes'));

  try {
    const doc = await payload.create({
      collection: 'sources',
      data: {
        title,
        url,
        kind,
        area,
        publishedAt,
        takeaways: text(fd, 'takeaways', 20000) || null,
        course: idOf(fd, 'course'),
        track: idOf(fd, 'track'),
        book: idOf(fd, 'book'),
        author: text(fd, 'author', 200) || null,
        minutes:
          Number.isFinite(minutes) && minutes > 0 && minutes < 100000
            ? Math.round(minutes)
            : null,
        visibility: fd.get('private') ? 'private' : 'public',
      },
      user,
      overrideAccess: false,
    });
    return {
      status: 'saved',
      id: doc.id,
      title: doc.title,
      area: doc.area,
      day: dayKey(doc.publishedAt),
    };
  } catch (err) {
    payload.logger.error({ err }, 'Quick log: could not save');
    return {
      status: 'error',
      message: 'Couldn’t save that. Please try again.',
    };
  }
}
