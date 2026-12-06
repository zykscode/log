import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';

import { Progress, StatusPill } from '@/components/learning/Bits';
import { BookShelf, NoteList } from '@/components/learning/Cards';
import { LogList } from '@/components/learning/LogEntry';
import { RichText } from '@/components/rich-text/RichText';
import { EditLink } from '@/components/site/AuthorBar';
import { SaveOffline } from '@/components/site/Pwa';
import { MediaImage } from '@/components/ui/MediaImage';
import { SectionHeading } from '@/components/ui/PageHeader';
import { ButtonLink, StatusBadges, TagList } from '@/components/ui/Primitives';
import { COURSE_STATUS, courseKindOf, labelOf } from '@/lib/constants';
import { breadcrumbsLd, courseLd, JsonLd } from '@/lib/jsonld';
import {
  getBooks,
  getCourse,
  getLearningLog,
  getNotes,
  progressOf,
  shown,
} from '@/lib/learning';
import { buildMetadata } from '@/lib/metadata';
import {
  fallbackExcerpt,
  getPublicSlugs,
  getRedirectFor,
  getSettings,
} from '@/lib/queries';
import { docPath } from '@/lib/urls';
import { cn, formatDate, formatMinutes, plural } from '@/lib/utils';
import { getViewer } from '@/lib/viewer';
import type { Media } from '@/payload-types';

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPublicSlugs('courses')).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await getCourse((await params).slug, await getViewer());
  if (!course) return {};
  return buildMetadata({
    title: course.code ? `${course.code}: ${course.title}` : course.title,
    description: course.summary || fallbackExcerpt(course),
    path: docPath('courses', course),
    meta: course.meta,
    image: course.coverImage as Media,
    kind: 'Course',
    noindex: course.visibility === 'unlisted',
    tags: (course.tags ?? []).flatMap((t) =>
      typeof t === 'object' && t ? [t.title] : [],
    ),
  });
}

const dateRange = (start?: string | null, end?: string | null) =>
  [formatDate(start, 'short'), formatDate(end, 'short')]
    .filter(Boolean)
    .join(' – ');

export default async function CoursePage({ params }: Props) {
  const { slug } = await params;
  const viewer = await getViewer();
  const course = await getCourse(slug, viewer);
  if (!course) {
    const to = await getRedirectFor(`/learning/courses/${slug}`);
    if (to) permanentRedirect(to);
    notFound();
  }
  const [notes, books, reading, settings] = await Promise.all([
    getNotes(viewer, { courses: [course.id], limit: 200 }),
    getBooks(viewer, { course: course.id }),
    getLearningLog(viewer, { courses: [course.id], sourcesOnly: true }),
    getSettings(),
  ]);
  const kind = courseKindOf(course.kind);
  const isAcademic = course.kind === 'academic';
  const back = isAcademic
    ? { name: 'Academics', path: '/learning/academics' }
    : { name: 'Courses', path: '/learning/courses' };
  const track = shown(course.track, viewer);
  const progress = progressOf(course.modules);
  const cover =
    typeof course.coverImage === 'object'
      ? (course.coverImage as Media | null)
      : null;
  const minutes = notes.docs.reduce((n, d) => n + (d.studyMinutes ?? 0), 0);

  const facts = [
    course.code && ['Code', course.code],
    course.institution && [
      isAcademic ? 'School' : 'Provider',
      course.institution,
    ],
    course.instructor && [
      isAcademic ? 'Lecturer' : 'Instructor',
      course.instructor,
    ],
    (course.term || course.academicYear) && [
      'Term',
      [course.term, course.academicYear].filter(Boolean).join(' · '),
    ],
    course.credits && ['Credits', String(course.credits)],
    (course.startDate || course.endDate) && [
      'Dates',
      dateRange(course.startDate, course.endDate),
    ],
    course.grade && ['Grade', course.grade],
    minutes > 0 && ['Time logged', formatMinutes(minutes)],
  ].filter(Boolean) as [string, string][];

  return (
    <article className="pb-24">
      <JsonLd
        data={[
          courseLd(course, settings),
          breadcrumbsLd([
            { name: 'Learning', path: '/learning' },
            back,
            { name: course.title, path: docPath('courses', course) },
          ]),
        ]}
      />
      <header className="px-5 pb-12 pt-10 md:px-10 md:pt-14">
        <div className="eyebrow mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-muted">
          <Link href={back.path} className="hover:text-fg">
            ← {back.name}
          </Link>
          {kind && (
            <span>
              {kind.emoji} {kind.label}
            </span>
          )}
          <StatusPill
            value={course.status}
            label={labelOf(COURSE_STATUS, course.status)}
          />
          <StatusBadges
            status={course._status}
            visibility={course.visibility}
            publishedAt={course.publishedAt}
          />
          <EditLink collection="courses" id={course.id} />
        </div>
        {course.code && (
          <p className="mb-3 text-lg font-medium tabular-nums text-accent">
            {course.code}
          </p>
        )}
        <h1 className="display max-w-[16ch] animate-fade-up text-[clamp(2.8rem,9vw,8rem)]">
          {course.title}
        </h1>
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-6">
            {course.summary && (
              <p className="max-w-2xl text-xl leading-relaxed text-fg/85 md:text-2xl">
                {course.summary}
              </p>
            )}
            {track && (
              <p className="text-muted">
                Part of{' '}
                <Link
                  href={docPath('tracks', track)}
                  className="text-fg underline decoration-line underline-offset-4 hover:decoration-fg"
                >
                  {track.emoji} {track.title}
                </Link>
              </p>
            )}
          </div>
          <div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 text-sm">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="eyebrow text-[0.62rem] text-faint">{k}</dt>
                  <dd className="mt-1 leading-snug">{v}</dd>
                </div>
              ))}
            </dl>
            {course.links?.length ? (
              <div className="mt-6 flex flex-wrap gap-2">
                {course.links.map((l, i) => (
                  <ButtonLink
                    key={l.id ?? i}
                    href={l.url}
                    variant={i === 0 ? 'primary' : 'outline'}
                  >
                    {l.label}
                  </ButtonLink>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {cover && (
        <div className="mb-16 px-5 md:px-10">
          <MediaImage
            media={cover}
            aspect="21/9"
            priority
            sizes="100vw"
            className="rounded-2xl"
          />
        </div>
      )}

      <div className="mx-auto max-w-184 space-y-16 px-5 md:px-0">
        {course.modules?.length ? (
          <section aria-labelledby="syllabus">
            <div className="mb-4 flex items-end justify-between gap-6">
              <h2 id="syllabus" className="eyebrow text-accent">
                Syllabus
              </h2>
              {progress && (
                <Progress
                  done={progress.done}
                  total={progress.total}
                  className="w-48"
                />
              )}
            </div>
            <ol className="border-b border-line">
              {course.modules.map((m, i) => (
                <li
                  key={m.id ?? i}
                  className="grid grid-cols-[2rem_1fr_auto] items-baseline gap-3 border-t border-line py-3"
                >
                  <span
                    className={cn(
                      'text-center',
                      m.done ? 'text-accent' : 'text-faint',
                    )}
                    aria-label={m.done ? 'Covered' : 'Not yet covered'}
                  >
                    {m.done ? '✓' : '○'}
                  </span>
                  <span className={cn(m.done ? 'text-fg' : 'text-muted')}>
                    {m.title}
                  </span>
                  {m.week && (
                    <span className="text-xs tabular-nums text-faint">
                      {m.week}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {course.content ? <RichText data={course.content} /> : null}
      </div>

      {books.length > 0 && (
        <section className="mx-auto mt-20 max-w-360 px-5 md:px-10">
          <SectionHeading title="Textbooks & reading" href="/learning/books" />
          <BookShelf books={books} />
        </section>
      )}

      {reading.length > 0 && (
        <section className="mx-auto mt-20 max-w-360 px-5 md:px-10">
          <SectionHeading
            title={`Reading log · ${reading.length}`}
            href={`/learning/log?q=${encodeURIComponent(course.code || course.title)}`}
            linkLabel="Search in the log"
          />
          <LogList items={reading} />
        </section>
      )}

      <section className="mx-auto mt-20 max-w-360 px-5 md:px-10">
        <SectionHeading
          title={`Notes · ${notes.totalDocs}`}
          href={viewer.isAuthor ? '/admin/collections/notes/create' : undefined}
          linkLabel="New note"
        />
        {notes.docs.length ? (
          <NoteList notes={notes.docs} viewer={viewer} hideCourse />
        ) : (
          <p className="text-muted">No notes from this course yet.</p>
        )}
        {notes.docs.length > 0 && minutes > 0 && (
          <p className="mt-4 text-sm text-muted">
            {plural(notes.totalDocs, 'note')} · {formatMinutes(minutes)} of
            study logged.
          </p>
        )}
      </section>

      <div className="mx-auto mt-16 max-w-184 space-y-10 px-5 md:px-0">
        <TagList tags={course.tags} />
        <SaveOffline />
      </div>
    </article>
  );
}
