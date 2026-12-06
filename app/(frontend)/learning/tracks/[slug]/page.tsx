import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';

import { Progress, StatusPill } from '@/components/learning/Bits';
import { BookShelf, CourseRow, NoteList } from '@/components/learning/Cards';
import { LogList } from '@/components/learning/LogEntry';
import { RichText } from '@/components/rich-text/RichText';
import { EditLink } from '@/components/site/AuthorBar';
import { SaveOffline } from '@/components/site/Pwa';
import { SectionHeading } from '@/components/ui/PageHeader';
import { StatusBadges, TagList } from '@/components/ui/Primitives';
import { labelOf, RESOURCE_KINDS, TRACK_STATUS } from '@/lib/constants';
import { breadcrumbsLd, JsonLd } from '@/lib/jsonld';
import {
  getBooks,
  getCourses,
  getLearningLog,
  getNotes,
  getTrack,
  progressOf,
} from '@/lib/learning';
import { buildMetadata } from '@/lib/metadata';
import { fallbackExcerpt, getPublicSlugs, getRedirectFor } from '@/lib/queries';
import { docPath } from '@/lib/urls';
import { cn, formatDate, formatMinutes } from '@/lib/utils';
import { getViewer } from '@/lib/viewer';

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPublicSlugs('tracks')).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const track = await getTrack((await params).slug, await getViewer());
  if (!track) return {};
  return buildMetadata({
    title: `Learning ${track.title}`,
    description: track.summary || fallbackExcerpt(track),
    path: docPath('tracks', track),
    meta: track.meta,
    kind: 'Learning',
    noindex: track.visibility === 'unlisted',
  });
}

export default async function TrackPage({ params }: Props) {
  const { slug } = await params;
  const viewer = await getViewer();
  const track = await getTrack(slug, viewer);
  if (!track) {
    const to = await getRedirectFor(`/learning/tracks/${slug}`);
    if (to) permanentRedirect(to);
    notFound();
  }
  const [notes, courses, books, reading] = await Promise.all([
    getNotes(viewer, { track: track.id, limit: 100 }),
    getCourses(viewer, { track: track.id }),
    getBooks(viewer, { track: track.id }),
    getLearningLog(viewer, { track: track.id, sourcesOnly: true }),
  ]);
  const progress = progressOf(track.goals);
  const minutes = notes.docs.reduce((n, d) => n + (d.studyMinutes ?? 0), 0);

  return (
    <article className="pb-24">
      <JsonLd
        data={breadcrumbsLd([
          { name: 'Learning', path: '/learning' },
          { name: track.title, path: docPath('tracks', track) },
        ])}
      />
      <header className="px-5 pb-12 pt-10 md:px-10 md:pt-14">
        <div className="eyebrow mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-muted">
          <Link href="/learning" className="hover:text-fg">
            ← Learning
          </Link>
          <StatusPill
            value={track.status}
            label={labelOf(TRACK_STATUS, track.status)}
          />
          {track.startedAt && (
            <span>Since {formatDate(track.startedAt, 'month')}</span>
          )}
          <StatusBadges
            status={track._status}
            visibility={track.visibility}
            publishedAt={track.publishedAt}
          />
          <EditLink collection="tracks" id={track.id} />
        </div>
        {track.emoji && (
          <p
            className="mb-4 text-[clamp(3.5rem,8vw,6rem)] leading-none"
            aria-hidden
          >
            {track.emoji}
          </p>
        )}
        <h1 className="display max-w-[16ch] animate-fade-up text-[clamp(3rem,10vw,9rem)]">
          {track.title}
        </h1>
        {track.summary && (
          <p className="mt-8 max-w-2xl text-xl leading-relaxed text-fg/85 md:text-2xl">
            {track.summary}
          </p>
        )}
        {(notes.totalDocs > 0 || minutes > 0) && (
          <p className="mt-4 text-muted">
            {notes.totalDocs} {notes.totalDocs === 1 ? 'note' : 'notes'}
            {minutes > 0 ? ` · ${formatMinutes(minutes)} logged` : ''}
          </p>
        )}
      </header>

      <div className="mx-auto max-w-184 space-y-14 px-5 md:px-0">
        {track.goals?.length ? (
          <section aria-labelledby="goals">
            <div className="mb-4 flex items-end justify-between gap-6">
              <h2 id="goals" className="eyebrow text-accent">
                Goals
              </h2>
              {progress && (
                <Progress
                  done={progress.done}
                  total={progress.total}
                  className="w-48"
                />
              )}
            </div>
            <ul className="border-b border-line">
              {track.goals.map((g, i) => (
                <li
                  key={g.id ?? i}
                  className="flex gap-3 border-t border-line py-3"
                >
                  <span
                    className={g.done ? 'text-accent' : 'text-faint'}
                    aria-label={g.done ? 'Done' : 'Not yet'}
                  >
                    {g.done ? '✓' : '○'}
                  </span>
                  <span className={cn(g.done ? 'text-fg' : 'text-muted')}>
                    {g.text}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {track.resources?.length ? (
          <section>
            <h2 className="eyebrow mb-4 text-faint">Learning from</h2>
            <ul className="border-b border-line">
              {track.resources.map((r, i) => {
                const inner = (
                  <>
                    <span className="flex min-w-0 items-baseline gap-3">
                      <span
                        className={r.done ? 'text-accent' : 'text-faint'}
                        aria-label={r.done ? 'Finished' : 'In progress'}
                      >
                        {r.done ? '✓' : '·'}
                      </span>
                      <span className="truncate">{r.label}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3 text-xs text-muted">
                      {r.kind && (
                        <span className="eyebrow text-[0.6rem]">
                          {labelOf(RESOURCE_KINDS, r.kind)}
                        </span>
                      )}
                      {r.url && <span aria-hidden>↗</span>}
                    </span>
                  </>
                );
                return (
                  <li key={r.id ?? i} className="border-t border-line">
                    {r.url ? (
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-4 py-3 hover:text-accent"
                      >
                        {inner}
                      </a>
                    ) : (
                      <div className="flex items-center justify-between gap-4 py-3">
                        {inner}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        {track.content ? <RichText data={track.content} /> : null}
      </div>

      {courses.length > 0 && (
        <section className="mx-auto mt-20 max-w-360 px-5 md:px-10">
          <SectionHeading title="Courses" />
          <div className="border-b border-line">
            {courses.map((c) => (
              <CourseRow key={c.id} course={c} showTerm />
            ))}
          </div>
        </section>
      )}

      {books.length > 0 && (
        <section className="mx-auto mt-20 max-w-360 px-5 md:px-10">
          <SectionHeading title="Books" />
          <BookShelf books={books} />
        </section>
      )}

      {reading.length > 0 && (
        <section className="mx-auto mt-20 max-w-360 px-5 md:px-10">
          <SectionHeading
            title={`Reading log · ${reading.length}`}
            href={`/learning/log?q=${encodeURIComponent(track.title)}`}
            linkLabel="Search in the log"
          />
          <LogList items={reading} />
        </section>
      )}

      {notes.docs.length > 0 && (
        <section className="mx-auto mt-20 max-w-360 px-5 md:px-10">
          <SectionHeading title={`Notes · ${notes.totalDocs}`} />
          <NoteList notes={notes.docs} viewer={viewer} />
        </section>
      )}

      <div className="mx-auto mt-16 max-w-184 space-y-10 px-5 md:px-0">
        <TagList tags={track.tags} />
        <SaveOffline />
      </div>
    </article>
  );
}
