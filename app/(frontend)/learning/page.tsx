import Link from 'next/link';

import { Heatmap } from '@/components/content/Heatmap';
import {
  AuthorLinks,
  LearningNav,
  NEW_LEARNING,
  StatTiles,
} from '@/components/learning/Bits';
import {
  BookShelf,
  CourseRow,
  NoteList,
  TrackCard,
} from '@/components/learning/Cards';
import { LogList } from '@/components/learning/LogEntry';
import { ListingSeo } from '@/components/ui/ListingSeo';
import { PageHeader, SectionHeading } from '@/components/ui/PageHeader';
import {
  Container,
  EmptyState,
  StatusBadges,
} from '@/components/ui/Primitives';
import {
  getBooks,
  getCourses,
  getLearningLog,
  getLearningYear,
  getNotes,
  getStudyCalendar,
  getTracks,
  groupByYearAndTerm,
} from '@/lib/learning';
import { buildMetadata } from '@/lib/metadata';
import { getProjects } from '@/lib/queries';
import { docPath } from '@/lib/urls';
import { formatMinutes } from '@/lib/utils';
import { getViewer } from '@/lib/viewer';

export const revalidate = 3600;

const DESCRIPTION =
  'Everything I’m learning — school, courses, books, side projects — and the notes I take along the way.';

export const generateMetadata = () =>
  buildMetadata({
    title: 'Learning',
    description: DESCRIPTION,
    path: '/learning',
    kind: 'Learning',
  });

export default async function LearningPage() {
  const viewer = await getViewer();
  const year = new Date().getFullYear();
  const [
    tracks,
    academic,
    otherCourses,
    reading,
    finished,
    projects,
    notes,
    calendar,
    stats,
    log,
  ] = await Promise.all([
    getTracks(viewer),
    getCourses(viewer, { kind: 'academic' }),
    getCourses(viewer, { notKind: 'academic', status: ['in-progress'] }),
    getBooks(viewer, { status: 'reading' }),
    getBooks(viewer, { status: 'finished', limit: 6 }),
    getProjects(viewer, { status: 'ongoing' }),
    getNotes(viewer, { limit: 6 }),
    getStudyCalendar(viewer),
    getLearningYear(viewer, year),
    getLearningLog(viewer, { sourcesOnly: true, limit: 5 }),
  ]);
  const thisYear = groupByYearAndTerm(academic)[0];
  const activeTracks = tracks.filter((t) => t.status !== 'paused');
  const shelf = [...reading, ...finished].slice(0, 6);
  const isEmpty =
    !tracks.length &&
    !academic.length &&
    !otherCourses.length &&
    !shelf.length &&
    !projects.length &&
    !notes.totalDocs &&
    !log.length;

  const tiles: { value: number | string; label: string }[] = [
    { value: stats.notes, label: `Notes in ${year}` },
    ...(stats.minutes >= 60
      ? [
          {
            value: Math.round(stats.minutes / 60).toLocaleString('en-GB'),
            label: 'Hours studied',
          },
        ]
      : []),
    { value: stats.courses, label: `Courses in ${year}` },
    { value: stats.booksFinished, label: `Books read in ${year}` },
  ];

  return (
    <>
      <ListingSeo
        name="Learning"
        path="/learning"
        description={DESCRIPTION}
        items={[
          ...activeTracks.map((t) => ({
            name: t.title,
            path: docPath('tracks', t),
          })),
          ...notes.docs.map((n) => ({
            name: n.title,
            path: docPath('notes', n),
          })),
        ]}
      />
      <PageHeader
        title="Learning"
        kicker={`${year} in learning`}
        description={DESCRIPTION}
        aside={
          viewer.isAuthor ? <AuthorLinks links={NEW_LEARNING} /> : undefined
        }
      />
      <LearningNav active="overview" />

      <Container size="wide" className="space-y-24 pb-24">
        {isEmpty ? (
          <EmptyState title="The learning journal starts soon">
            Courses, notes and books will appear here.
          </EmptyState>
        ) : (
          <section aria-label={`${year} so far`} className="space-y-6">
            <StatTiles items={tiles} />
            {Object.keys(calendar).length > 0 && (
              <div className="rounded-2xl border border-line p-5 md:p-7">
                <Heatmap days={calendar} label="learning notes" />
              </div>
            )}
          </section>
        )}

        {log.length > 0 && (
          <section>
            <SectionHeading
              title="Lately read"
              href="/learning/log"
              linkLabel="Search the reading log"
            />
            <LogList items={log} />
          </section>
        )}

        {activeTracks.length > 0 && (
          <section>
            <SectionHeading title="Currently learning" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {activeTracks.map((t) => (
                <TrackCard key={t.id} track={t} />
              ))}
            </div>
          </section>
        )}

        {thisYear && (
          <section>
            <SectionHeading
              title={`Academics · ${thisYear.year}`}
              href="/learning/academics"
              linkLabel="All years"
            />
            {thisYear.terms.map((t) => (
              <div key={t.term} className="mb-10 last:mb-0">
                <h3 className="eyebrow mb-1 text-faint">{t.term}</h3>
                <div className="border-b border-line">
                  {t.courses.map((c) => (
                    <CourseRow key={c.id} course={c} />
                  ))}
                </div>
              </div>
            ))}
          </section>
        )}

        {otherCourses.length > 0 && (
          <section>
            <SectionHeading
              title="Courses in progress"
              href="/learning/courses"
              linkLabel="All courses"
            />
            <div className="border-b border-line">
              {otherCourses.map((c) => (
                <CourseRow key={c.id} course={c} />
              ))}
            </div>
          </section>
        )}

        {shelf.length > 0 && (
          <section>
            <SectionHeading
              title={reading.length ? 'Reading' : 'Recently read'}
              href="/learning/books"
              linkLabel="Bookshelf"
            />
            <BookShelf books={shelf} />
          </section>
        )}

        {projects.length > 0 && (
          <section>
            <SectionHeading
              title="Projects I’m on"
              href="/work"
              linkLabel="All work"
            />
            <ul className="border-b border-line">
              {projects.map((p) => (
                <li
                  key={p.id}
                  className="group relative grid gap-x-8 gap-y-1 border-t border-line py-6 md:grid-cols-[1fr_auto] md:items-center"
                >
                  <div className="min-w-0">
                    <Link
                      href={docPath('projects', p)}
                      className="text-xl font-medium leading-snug tracking-[-0.015em] after:absolute after:inset-0 group-hover:text-accent md:text-2xl"
                    >
                      {p.title}
                    </Link>
                    {p.summary && (
                      <p className="mt-1 line-clamp-2 text-muted">
                        {p.summary}
                      </p>
                    )}
                    <StatusBadges
                      status={p._status}
                      visibility={p.visibility}
                      publishedAt={p.publishedAt}
                    />
                  </div>
                  {p.stack?.length ? (
                    <p className="eyebrow text-[0.62rem] text-faint">
                      {p.stack.slice(0, 4).join(' · ')}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        )}

        {notes.docs.length > 0 && (
          <section>
            <SectionHeading
              title="Latest notes"
              href="/learning/notes"
              linkLabel={`All ${notes.totalDocs} notes`}
            />
            <NoteList notes={notes.docs} viewer={viewer} />
            {stats.minutes > 0 && (
              <p className="mt-4 text-sm text-muted">
                {formatMinutes(stats.minutes)} of study logged in {year}.
              </p>
            )}
          </section>
        )}

        {tracks.length > activeTracks.length && (
          <section>
            <SectionHeading title="On pause" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {tracks
                .filter((t) => t.status === 'paused')
                .map((t) => (
                  <TrackCard key={t.id} track={t} />
                ))}
            </div>
          </section>
        )}
      </Container>
    </>
  );
}
