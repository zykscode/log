import 'server-only';

import type { PaginatedDocs, Where } from 'payload';
import { cache } from 'react';

import type { LogItem } from '@/components/learning/LogEntry';
import type { Book, Course, Note, Source, Tag, Track } from '@/payload-types';

import { noteTypeOf, sourceKindOf } from './constants';
import { getPayloadClient } from './payload';
import { and, LIST_SELECT, neighbours, visible } from './queries';
import { docPath } from './urls';
import { dayKey, takeawayLines } from './utils';
import type { Viewer } from './viewer';

type ID = number | string;

/**
 * Linked docs (a note's course, track, book, project) are loaded with just
 * enough to draw a chip and decide whether the visitor may see it.
 */
const STATE = { _status: true, visibility: true, publishedAt: true } as const;
const POPULATE = {
  courses: { title: true, slug: true, code: true, kind: true, ...STATE },
  tracks: { title: true, slug: true, emoji: true, ...STATE },
  books: { title: true, slug: true, author: true, ...STATE },
  projects: { title: true, slug: true, ...STATE },
} as const;

type Linkable = {
  _status?: string | null;
  visibility?: string | null;
  publishedAt?: string | null;
};

/**
 * A populated relationship the current viewer may follow. The Local API runs
 * with full access, so a public note that points at a private or unpublished
 * course must not reveal it.
 */
export function shown<T extends Linkable>(
  value: T | number | string | null | undefined,
  viewer: Viewer,
): T | null {
  if (!value || typeof value !== 'object') return null;
  if (viewer.isAuthor) return value;
  if (value._status && value._status !== 'published') return null;
  if (value.visibility === 'private') return null;
  if (value.publishedAt && new Date(value.publishedAt) > new Date())
    return null;
  return value;
}

/** Ticked items out of all items, e.g. a course syllabus or a track's goals. */
export function progressOf(items?: { done?: boolean | null }[] | null) {
  const total = items?.length ?? 0;
  if (!total) return null;
  const done = items!.filter((i) => i.done).length;
  return { done, total, ratio: done / total };
}

/** Grades are private unless “Show grade publicly” is ticked. */
function hideGrade<T extends Pick<Course, 'grade' | 'showGrade'>>(
  course: T,
  viewer: Viewer,
): T {
  return viewer.isAuthor || course.showGrade
    ? course
    : { ...course, grade: null };
}

/* ------------------------------------------------------------------ */
/* Courses                                                             */
/* ------------------------------------------------------------------ */

export async function getCourses(
  viewer: Viewer,
  q: {
    kind?: Course['kind'];
    notKind?: Course['kind'];
    status?: Course['status'][];
    track?: ID;
    limit?: number;
  } = {},
): Promise<Course[]> {
  const payload = await getPayloadClient();
  const res = await payload.find({
    collection: 'courses',
    draft: viewer.isAuthor,
    depth: 1,
    limit: q.limit ?? 200,
    sort: ['-startDate', '-publishedAt'],
    select: LIST_SELECT,
    populate: POPULATE,
    joins: false,
    where: and(
      visible(viewer, 'listed'),
      q.kind ? { kind: { equals: q.kind } } : undefined,
      q.notKind ? { kind: { not_equals: q.notKind } } : undefined,
      q.status?.length ? { status: { in: q.status } } : undefined,
      q.track ? { track: { equals: q.track } } : undefined,
    ),
  });
  return (res.docs as Course[]).map((c) => hideGrade(c, viewer));
}

export const getCourse = cache(
  async (slug: string, viewer: Viewer): Promise<Course | null> => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'courses',
      draft: viewer.isAuthor,
      depth: 2,
      limit: 1,
      joins: false,
      where: and({ slug: { equals: slug } }, visible(viewer, 'direct')),
    });
    const course = res.docs[0] as Course | undefined;
    return course ? hideGrade(course, viewer) : null;
  },
);

export type TermGroup = { term: string; courses: Course[] };
export type YearGroup = {
  year: string;
  terms: TermGroup[];
  credits: number;
  completed: number;
  total: number;
};

const firstDate = (cs: Course[]) =>
  cs
    .map((c) => c.startDate ?? '')
    .filter(Boolean)
    .sort()[0] ?? '9999';

/**
 * Academic year → term → courses. Years newest first; terms in the order
 * they started. Courses without an academic year fall back to their start
 * year, then to “Other”.
 */
export function groupByYearAndTerm(courses: Course[]): YearGroup[] {
  const years = new Map<string, Map<string, Course[]>>();
  for (const c of courses) {
    const year = c.academicYear?.trim() || c.startDate?.slice(0, 4) || 'Other';
    const term = c.term?.trim() || 'Courses';
    if (!years.has(year)) years.set(year, new Map());
    const terms = years.get(year)!;
    if (!terms.has(term)) terms.set(term, []);
    terms.get(term)!.push(c);
  }
  return [...years.entries()]
    .sort(([a], [b]) =>
      a === 'Other'
        ? 1
        : b === 'Other'
          ? -1
          : b.localeCompare(a, 'en', { numeric: true }),
    )
    .map(([year, terms]) => {
      const all = [...terms.values()].flat();
      return {
        year,
        terms: [...terms.entries()]
          .map(([term, list]) => ({
            term,
            courses: list.sort((a, b) =>
              (a.code ?? a.title).localeCompare(b.code ?? b.title, 'en', {
                numeric: true,
              }),
            ),
          }))
          .sort(
            (a, b) =>
              firstDate(a.courses).localeCompare(firstDate(b.courses)) ||
              a.term.localeCompare(b.term),
          ),
        credits: all.reduce((n, c) => n + (c.credits ?? 0), 0),
        completed: all.filter((c) => c.status === 'completed').length,
        total: all.length,
      };
    });
}

/* ------------------------------------------------------------------ */
/* Notes (the learning journal)                                        */
/* ------------------------------------------------------------------ */

type NoteQuery = {
  page?: number;
  limit?: number;
  courses?: ID[];
  track?: ID;
  book?: ID;
  project?: ID;
  tag?: ID;
};

const noteFilters = (q: NoteQuery): (Where | undefined)[] => [
  q.courses
    ? { course: { in: q.courses.length ? q.courses : [-1] } }
    : undefined,
  q.track ? { track: { equals: q.track } } : undefined,
  q.book ? { book: { equals: q.book } } : undefined,
  q.project ? { project: { equals: q.project } } : undefined,
  q.tag ? { tags: { contains: q.tag } } : undefined,
];

export async function getNotes(
  viewer: Viewer,
  q: NoteQuery = {},
): Promise<PaginatedDocs<Note>> {
  const payload = await getPayloadClient();
  return payload.find({
    collection: 'notes',
    draft: viewer.isAuthor,
    depth: 1,
    page: q.page ?? 1,
    limit: q.limit ?? 20,
    sort: '-publishedAt',
    select: LIST_SELECT,
    populate: POPULATE,
    where: and(visible(viewer, 'listed'), ...noteFilters(q)),
  }) as Promise<PaginatedDocs<Note>>;
}

export const getNote = cache(
  async (slug: string, viewer: Viewer): Promise<Note | null> => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'notes',
      draft: viewer.isAuthor,
      depth: 2,
      limit: 1,
      where: and({ slug: { equals: slug } }, visible(viewer, 'direct')),
    });
    return (res.docs[0] as Note) ?? null;
  },
);

/** Previous/next note — within the same course when the note has one. */
export function getNoteNeighbours(note: Note, viewer: Viewer) {
  const courseId =
    typeof note.course === 'object' ? note.course?.id : note.course;
  return neighbours(
    'notes',
    note,
    viewer,
    courseId ? { course: { equals: courseId } } : undefined,
  );
}

/** Notes per day for the past year (study calendar), plus time spent. */
export async function getStudyCalendar(viewer: Viewer, q: NoteQuery = {}) {
  const payload = await getPayloadClient();
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 371);
  const res = await payload.find({
    collection: 'notes',
    draft: viewer.isAuthor,
    depth: 0,
    pagination: false,
    select: { publishedAt: true },
    where: and(visible(viewer, 'listed'), ...noteFilters(q), {
      publishedAt: { greater_than_equal: since.toISOString() },
    }),
  });
  const days: Record<string, number> = {};
  for (const d of res.docs) {
    if (!d.publishedAt) continue;
    const key = d.publishedAt.slice(0, 10);
    days[key] = (days[key] ?? 0) + 1;
  }
  return days;
}

/* ------------------------------------------------------------------ */
/* Books                                                               */
/* ------------------------------------------------------------------ */

export async function getBooks(
  viewer: Viewer,
  q: {
    status?: Book['status'];
    course?: ID;
    track?: ID;
    tag?: ID;
    limit?: number;
  } = {},
): Promise<Book[]> {
  const payload = await getPayloadClient();
  const res = await payload.find({
    collection: 'books',
    draft: viewer.isAuthor,
    depth: 1,
    limit: q.limit ?? 500,
    sort: ['-finishedAt', '-startedAt', '-publishedAt'],
    select: LIST_SELECT,
    populate: POPULATE,
    joins: false,
    where: and(
      visible(viewer, 'listed'),
      q.status ? { status: { equals: q.status } } : undefined,
      q.course ? { course: { equals: q.course } } : undefined,
      q.track ? { track: { equals: q.track } } : undefined,
      q.tag ? { tags: { contains: q.tag } } : undefined,
    ),
  });
  return res.docs as Book[];
}

export const getBook = cache(
  async (slug: string, viewer: Viewer): Promise<Book | null> => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'books',
      draft: viewer.isAuthor,
      depth: 2,
      limit: 1,
      joins: false,
      where: and({ slug: { equals: slug } }, visible(viewer, 'direct')),
    });
    return (res.docs[0] as Book) ?? null;
  },
);

/* ------------------------------------------------------------------ */
/* Tracks (things I'm learning)                                        */
/* ------------------------------------------------------------------ */

export async function getTracks(viewer: Viewer): Promise<Track[]> {
  const payload = await getPayloadClient();
  const res = await payload.find({
    collection: 'tracks',
    draft: viewer.isAuthor,
    depth: 1,
    pagination: false,
    sort: ['sortOrder', '-startedAt'],
    select: LIST_SELECT,
    joins: false,
    where: and(visible(viewer, 'listed')),
  });
  return res.docs as Track[];
}

export const getTrack = cache(
  async (slug: string, viewer: Viewer): Promise<Track | null> => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'tracks',
      draft: viewer.isAuthor,
      depth: 2,
      limit: 1,
      joins: false,
      where: and({ slug: { equals: slug } }, visible(viewer, 'direct')),
    });
    return (res.docs[0] as Track) ?? null;
  },
);

/* ------------------------------------------------------------------ */
/* The year in learning                                                */
/* ------------------------------------------------------------------ */

export async function getLearningYear(viewer: Viewer, year: number) {
  const payload = await getPayloadClient();
  const from = `${year}-01-01T00:00:00.000Z`;
  const to = `${year + 1}-01-01T00:00:00.000Z`;
  const inYear = (d?: string | null) => Boolean(d && d >= from && d < to);
  const [notes, books, courses] = await Promise.all([
    payload.find({
      collection: 'notes',
      draft: viewer.isAuthor,
      depth: 0,
      pagination: false,
      select: { studyMinutes: true },
      where: and(visible(viewer, 'listed'), {
        publishedAt: { greater_than_equal: from, less_than: to },
      }),
    }),
    payload.find({
      collection: 'books',
      draft: viewer.isAuthor,
      depth: 0,
      pagination: false,
      select: { pages: true },
      where: and(
        visible(viewer, 'listed'),
        { status: { equals: 'finished' } },
        { finishedAt: { greater_than_equal: from, less_than: to } },
      ),
    }),
    payload.find({
      collection: 'courses',
      draft: viewer.isAuthor,
      depth: 0,
      pagination: false,
      joins: false,
      select: { startDate: true, endDate: true, status: true },
      where: and(visible(viewer, 'listed')),
    }),
  ]);
  // A course counts for the year if it ran during it (or is running now).
  const coursesThisYear = courses.docs.filter(
    (c) =>
      inYear(c.startDate) ||
      inYear(c.endDate) ||
      (c.startDate && c.startDate < from && c.endDate && c.endDate >= to) ||
      (c.status === 'in-progress' && new Date().getUTCFullYear() === year),
  );
  return {
    year,
    notes: notes.docs.length,
    minutes: notes.docs.reduce((n, d) => n + (d.studyMinutes ?? 0), 0),
    booksFinished: books.docs.length,
    pagesRead: books.docs.reduce((n, d) => n + (d.pages ?? 0), 0),
    courses: coursesThisYear.length,
    coursesCompleted: coursesThisYear.filter((c) => c.status === 'completed')
      .length,
  };
}

/* ------------------------------------------------------------------ */
/* Reading log (sources + notes, with takeaways)                       */
/* ------------------------------------------------------------------ */

/** Reading-log entries have no drafts: visitors see the public ones. */
const sourceVisible = (viewer: Viewer): Where[] =>
  viewer.isAuthor ? [] : [{ visibility: { equals: 'public' } }];

const hostOf = (url?: string | null) => {
  try {
    return url ? new URL(url).hostname.replace(/^www\./, '') : '';
  } catch {
    return '';
  }
};

const tagTitles = (tags?: (number | Tag)[] | null) =>
  (tags ?? []).flatMap((t) => (typeof t === 'object' && t ? [t.title] : []));

function chipsFor(doc: Source | Note, viewer: Viewer) {
  const out: LogItem['links'] = [];
  const course = shown(doc.course, viewer);
  const track = shown(doc.track, viewer);
  const book = shown(doc.book, viewer);
  const project = 'project' in doc ? shown(doc.project, viewer) : null;
  if (course)
    out.push({
      label: course.code || course.title,
      href: docPath('courses', course),
    });
  if (track)
    out.push({
      label: `${track.emoji || '✳'} ${track.title}`,
      href: docPath('tracks', track),
    });
  if (book)
    out.push({ label: `📖 ${book.title}`, href: docPath('books', book) });
  if (project)
    out.push({
      label: `🧰 ${project.title}`,
      href: docPath('projects', project),
    });
  return out;
}

/**
 * Everything learned, newest first: logged sources and learning notes, each
 * with its takeaways. Feeds /learning/log (searched in the browser) and the
 * “reading” lists on course and track pages.
 */
export async function getLearningLog(
  viewer: Viewer,
  q: {
    courses?: ID[];
    track?: ID;
    since?: string;
    limit?: number;
    /** Leave notes out (pages that already list them). */
    sourcesOnly?: boolean;
  } = {},
): Promise<LogItem[]> {
  const payload = await getPayloadClient();
  const filters: (Where | undefined)[] = [
    q.courses
      ? { course: { in: q.courses.length ? q.courses : [-1] } }
      : undefined,
    q.track ? { track: { equals: q.track } } : undefined,
    q.since ? { publishedAt: { greater_than_equal: q.since } } : undefined,
  ];
  const size = q.limit ? { limit: q.limit } : { pagination: false as const };
  const populate = { ...POPULATE, tags: { title: true } } as const;
  const [sources, notes] = await Promise.all([
    payload.find({
      collection: 'sources',
      depth: 1,
      ...size,
      sort: '-publishedAt',
      select: { searchText: false },
      populate,
      where: and(sourceVisible(viewer), ...filters),
    }),
    q.sourcesOnly
      ? { docs: [] as Note[] }
      : payload.find({
          collection: 'notes',
          draft: viewer.isAuthor,
          depth: 1,
          ...size,
          sort: '-publishedAt',
          select: {
            title: true,
            slug: true,
            type: true,
            area: true,
            takeaways: true,
            autoExcerpt: true,
            publishedAt: true,
            createdAt: true,
            studyMinutes: true,
            course: true,
            track: true,
            book: true,
            project: true,
            tags: true,
            _status: true,
            visibility: true,
          },
          populate,
          where: and(visible(viewer, 'listed'), ...filters),
        }),
  ]);

  const rows: { at: string; item: LogItem }[] = [
    ...(sources.docs as Source[]).map((s) => {
      const kind = sourceKindOf(s.kind);
      const host = hostOf(s.url);
      return {
        at: s.publishedAt,
        item: {
          id: `s${s.id}`,
          kind: 'source' as const,
          emoji: kind?.emoji ?? '🔖',
          typeLabel: kind?.label ?? 'Source',
          title: s.title,
          href: s.url && /^https?:\/\//.test(s.url) ? s.url : null,
          external: true,
          byline: [s.author, host].filter(Boolean).join(' · ') || undefined,
          day: dayKey(s.publishedAt),
          area: s.area,
          links: chipsFor(s, viewer),
          takeaways: takeawayLines(s.takeaways),
          minutes: s.minutes ?? undefined,
          tags: tagTitles(s.tags),
          isPrivate: s.visibility === 'private',
        },
      };
    }),
    ...(notes.docs as Note[]).map((n) => {
      const type = noteTypeOf(n.type);
      const at = n.publishedAt ?? n.createdAt;
      return {
        at,
        item: {
          id: `n${n.id}`,
          kind: 'note' as const,
          emoji: type?.emoji ?? '🗒️',
          typeLabel: type?.label ?? 'Note',
          title: n.title,
          href: docPath('notes', n),
          external: false,
          day: dayKey(at),
          area: n.area,
          links: chipsFor(n, viewer),
          takeaways: takeawayLines(n.takeaways),
          summary: n.autoExcerpt ?? undefined,
          minutes: n.studyMinutes ?? undefined,
          tags: tagTitles(n.tags),
          isPrivate: n.visibility === 'private',
          isDraft: n._status === 'draft',
        },
      };
    }),
  ];
  rows.sort((a, b) => b.at.localeCompare(a.at));
  const items = rows.map((r) => r.item);
  return q.limit ? items.slice(0, q.limit) : items;
}
