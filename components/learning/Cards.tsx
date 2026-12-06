import Link from 'next/link';

import { MediaImage } from '@/components/ui/MediaImage';
import { StatusBadges } from '@/components/ui/Primitives';
import {
  COURSE_STATUS,
  courseKindOf,
  labelOf,
  noteTypeOf,
  TRACK_STATUS,
} from '@/lib/constants';
import { progressOf, shown } from '@/lib/learning';
import { fallbackExcerpt } from '@/lib/queries';
import { docPath } from '@/lib/urls';
import { cn, dateParts, formatDate, formatMinutes, plural } from '@/lib/utils';
import type { Viewer } from '@/lib/viewer';
import type { Book, Course, Media, Note, Track } from '@/payload-types';

import { Chip, Progress, Stars, StatusPill } from './Bits';

/* ------------------------------------------------------------------ */
/* Courses                                                             */
/* ------------------------------------------------------------------ */

export function CourseRow({
  course,
  showTerm,
}: {
  course: Course;
  showTerm?: boolean;
}) {
  const kind = courseKindOf(course.kind);
  const progress = progressOf(course.modules);
  const details = [
    course.institution,
    showTerm && [course.term, course.academicYear].filter(Boolean).join(' · '),
    course.instructor,
    course.credits ? plural(course.credits, 'credit') : null,
  ].filter(Boolean);
  return (
    <article className="group relative grid grid-cols-1 gap-x-8 gap-y-2 border-t border-line py-6 md:grid-cols-[8rem_1fr_13rem] md:items-center">
      <div className="eyebrow text-[0.7rem] tabular-nums text-muted">
        {course.code || (kind && `${kind.emoji} ${kind.label}`)}
      </div>
      <div className="min-w-0">
        <h3 className="text-xl font-medium leading-snug tracking-[-0.015em] md:text-2xl">
          <Link
            href={docPath('courses', course)}
            className="after:absolute after:inset-0 group-hover:text-accent"
          >
            {course.title}
          </Link>
        </h3>
        {details.length > 0 && (
          <p className="mt-1 text-sm text-muted">{details.join(' · ')}</p>
        )}
        <div className="mt-1.5 empty:hidden">
          <StatusBadges
            status={course._status}
            visibility={course.visibility}
            publishedAt={course.publishedAt}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2.5 md:items-end">
        <div className="flex flex-wrap items-center gap-3">
          <StatusPill
            value={course.status}
            label={labelOf(COURSE_STATUS, course.status)}
          />
          {course.grade && (
            <span className="text-sm">
              <span className="text-faint">Grade </span>
              <span className="font-medium">{course.grade}</span>
            </span>
          )}
        </div>
        {progress && (
          <Progress
            done={progress.done}
            total={progress.total}
            className="w-full max-w-xs md:w-44"
          />
        )}
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Notes                                                               */
/* ------------------------------------------------------------------ */

/** Learning note row: date block · type · title · excerpt · linked course/track/book. */
export function NoteRow({
  note,
  viewer,
  hideCourse,
}: {
  note: Note;
  viewer: Viewer;
  hideCourse?: boolean;
}) {
  const d = note.publishedAt ? dateParts(note.publishedAt) : null;
  const type = noteTypeOf(note.type);
  const course = hideCourse ? null : shown(note.course, viewer);
  const track = shown(note.track, viewer);
  const book = shown(note.book, viewer);
  const project = shown(note.project, viewer);
  const excerpt = fallbackExcerpt(note);
  return (
    <article className="group relative grid grid-cols-[4.5rem_1fr] gap-5 border-t border-line py-6 md:grid-cols-[6rem_1fr_auto] md:gap-8">
      {d && (
        <div className="text-center leading-none">
          <div className="display text-[3.2rem] md:text-[4.2rem]">{d.day}</div>
          <div className="eyebrow mt-1 text-[0.65rem] text-muted">
            {d.month} {d.year}
          </div>
        </div>
      )}
      <div className="min-w-0 self-center">
        <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs text-muted">
          {type && (
            <span className="eyebrow text-[0.62rem] text-accent">
              {type.emoji} {type.label}
            </span>
          )}
          {note.week && <span>· {note.week}</span>}
          <StatusBadges
            status={note._status}
            visibility={note.visibility}
            publishedAt={note.publishedAt}
          />
        </div>
        <h3 className="text-xl font-medium leading-snug tracking-[-0.015em] md:text-2xl">
          <Link
            href={docPath('notes', note)}
            className="after:absolute after:inset-0 group-hover:text-accent"
          >
            {note.title}
          </Link>
        </h3>
        {excerpt && <p className="mt-1.5 line-clamp-2 text-muted">{excerpt}</p>}
        {(course || track || book || project) && (
          <div className="mt-3 flex flex-wrap gap-2">
            {course && (
              <Chip href={docPath('courses', course)}>
                {courseKindOf(course.kind)?.emoji ?? '🎓'}{' '}
                {course.code || course.title}
              </Chip>
            )}
            {track && (
              <Chip href={docPath('tracks', track)}>
                {track.emoji || '✳'} {track.title}
              </Chip>
            )}
            {book && <Chip href={docPath('books', book)}>📖 {book.title}</Chip>}
            {project && (
              <Chip href={docPath('projects', project)}>
                🧰 {project.title}
              </Chip>
            )}
          </div>
        )}
      </div>
      {note.studyMinutes ? (
        <div className="col-start-2 text-sm tabular-nums text-muted md:col-start-auto md:self-center">
          ⏱ {formatMinutes(note.studyMinutes)}
        </div>
      ) : null}
    </article>
  );
}

export function NoteList({
  notes,
  viewer,
  hideCourse,
}: {
  notes: Note[];
  viewer: Viewer;
  hideCourse?: boolean;
}) {
  return (
    <div className="border-b border-line">
      {notes.map((n) => (
        <NoteRow key={n.id} note={n} viewer={viewer} hideCourse={hideCourse} />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Books                                                               */
/* ------------------------------------------------------------------ */

const COVER_TONES = [
  'bg-ember text-bone',
  'bg-plum text-bone',
  'bg-moss text-bone',
  'bg-rust text-bone',
  'bg-ink text-bone',
  'bg-sand text-ink',
];
const hash = (s: string) =>
  [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** The uploaded cover, or a typeset one in the site palette. */
export function BookCover({
  book,
  size = 'sm',
  priority,
  className,
}: {
  book: Pick<Book, 'title' | 'author' | 'coverImage'>;
  size?: 'sm' | 'lg';
  priority?: boolean;
  className?: string;
}) {
  const cover =
    typeof book.coverImage === 'object' ? (book.coverImage as Media) : null;
  const shadow =
    'shadow-[0_1px_0_rgba(0,0,0,0.04),0_12px_28px_-14px_rgba(0,0,0,0.45)]';
  if (cover?.url && cover.mimeType?.startsWith('image/')) {
    return (
      <MediaImage
        media={cover}
        alt={`Cover of ${book.title}`}
        aspect="2/3"
        priority={priority}
        sizes={
          size === 'lg'
            ? '(min-width: 768px) 18rem, 60vw'
            : '(min-width: 1024px) 12rem, 40vw'
        }
        className={cn('rounded-md', shadow, className)}
      />
    );
  }
  return (
    <div
      aria-hidden
      className={cn(
        'flex aspect-[2/3] flex-col justify-between overflow-hidden rounded-md',
        size === 'lg' ? 'p-6' : 'p-3.5',
        COVER_TONES[hash(book.title) % COVER_TONES.length],
        shadow,
        className,
      )}
    >
      <span
        className={cn(
          'line-clamp-6 font-medium uppercase leading-[0.95] tracking-[-0.02em] [overflow-wrap:anywhere]',
          size === 'lg' ? 'text-3xl' : 'text-[0.95rem]',
        )}
      >
        {book.title}
      </span>
      {book.author && (
        <span
          className={cn(
            'uppercase tracking-wider opacity-70',
            size === 'lg' ? 'text-xs' : 'text-[0.6rem]',
          )}
        >
          {book.author}
        </span>
      )}
    </div>
  );
}

export function BookCard({ book }: { book: Book }) {
  return (
    <article className="group relative flex flex-col">
      <BookCover
        book={book}
        className="transition-transform duration-500 group-hover:-translate-y-1"
      />
      <h3 className="mt-3 font-medium leading-snug">
        <Link
          href={docPath('books', book)}
          className="after:absolute after:inset-0 group-hover:text-accent"
        >
          {book.title}
        </Link>
      </h3>
      {book.author && <p className="text-sm text-muted">{book.author}</p>}
      <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-muted">
        <Stars rating={book.rating} />
        {book.favourite && (
          <span className="text-accent" title="Favourite">
            ♥
          </span>
        )}
        {book.status === 'finished' && book.finishedAt && (
          <time dateTime={book.finishedAt}>
            {formatDate(book.finishedAt, 'short')}
          </time>
        )}
      </div>
      <div className="mt-1.5 empty:hidden">
        <StatusBadges
          status={book._status}
          visibility={book.visibility}
          publishedAt={book.publishedAt}
        />
      </div>
    </article>
  );
}

export function BookShelf({
  books,
  className,
}: {
  books: Book[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        'grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6',
        className,
      )}
    >
      {books.map((b) => (
        <BookCard key={b.id} book={b} />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tracks                                                              */
/* ------------------------------------------------------------------ */

export function TrackCard({ track }: { track: Track }) {
  const progress = progressOf(track.goals);
  return (
    <article className="group relative flex flex-col rounded-2xl border border-line p-5 transition-colors hover:border-fg/40 md:p-6">
      <div className="mb-6 flex items-start justify-between gap-4">
        <span className="text-4xl leading-none" aria-hidden>
          {track.emoji || '✳'}
        </span>
        <StatusPill
          value={track.status}
          label={labelOf(TRACK_STATUS, track.status)}
        />
      </div>
      <h3 className="text-2xl font-medium leading-tight tracking-[-0.02em]">
        <Link
          href={docPath('tracks', track)}
          className="after:absolute after:inset-0 group-hover:text-accent"
        >
          {track.title}
        </Link>
      </h3>
      {track.summary && (
        <p className="mt-2 line-clamp-3 text-sm text-muted">{track.summary}</p>
      )}
      <div className="mt-auto space-y-2 pt-6">
        <StatusBadges
          status={track._status}
          visibility={track.visibility}
          publishedAt={track.publishedAt}
        />
        {progress ? (
          <Progress done={progress.done} total={progress.total} />
        ) : track.startedAt ? (
          <p className="text-xs text-faint">
            Since {formatDate(track.startedAt, 'month')}
          </p>
        ) : null}
      </div>
    </article>
  );
}
