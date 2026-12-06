import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';

import { PrevNext } from '@/components/content/Navigation';
import { Chip } from '@/components/learning/Bits';
import { RichText } from '@/components/rich-text/RichText';
import { EditLink } from '@/components/site/AuthorBar';
import { SaveOffline } from '@/components/site/Pwa';
import { MediaImage } from '@/components/ui/MediaImage';
import { StatusBadges, TagList } from '@/components/ui/Primitives';
import { courseKindOf, noteTypeOf } from '@/lib/constants';
import { breadcrumbsLd, JsonLd, noteLd } from '@/lib/jsonld';
import { getNote, getNoteNeighbours, shown } from '@/lib/learning';
import { buildMetadata } from '@/lib/metadata';
import {
  fallbackExcerpt,
  getPublicSlugs,
  getRedirectFor,
  getSettings,
} from '@/lib/queries';
import { docPath } from '@/lib/urls';
import { cn, formatDate, formatMinutes, takeawayLines } from '@/lib/utils';
import { getViewer } from '@/lib/viewer';
import type { Media } from '@/payload-types';

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPublicSlugs('notes')).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const note = await getNote((await params).slug, await getViewer());
  if (!note) return {};
  return buildMetadata({
    title: note.title,
    description: fallbackExcerpt(note),
    path: docPath('notes', note),
    meta: note.meta,
    image: note.coverImage as Media,
    kind: 'Learning',
    type: 'article',
    publishedTime: note.publishedAt,
    modifiedTime: note.updatedAt,
    section: 'Learning',
    noindex: note.visibility !== 'public',
    tags: (note.tags ?? []).flatMap((t) =>
      typeof t === 'object' && t ? [t.title] : [],
    ),
  });
}

export default async function NotePage({ params }: Props) {
  const { slug } = await params;
  const viewer = await getViewer();
  const note = await getNote(slug, viewer);
  if (!note) {
    const to = await getRedirectFor(`/learning/notes/${slug}`);
    if (to) permanentRedirect(to);
    notFound();
  }
  const [{ previous, next }, settings] = await Promise.all([
    getNoteNeighbours(note, viewer),
    getSettings(),
  ]);
  const type = noteTypeOf(note.type);
  const course = shown(note.course, viewer);
  const track = shown(note.track, viewer);
  const book = shown(note.book, viewer);
  const project = shown(note.project, viewer);
  const back = course
    ? {
        name: course.code || course.title,
        path: docPath('courses', course),
      }
    : { name: 'Notes', path: '/learning/notes' };
  const cover =
    typeof note.coverImage === 'object' ? (note.coverImage as Media) : null;
  const takeaways = takeawayLines(note.takeaways);

  return (
    <article className="pb-24">
      <JsonLd
        data={[
          noteLd(note, settings),
          breadcrumbsLd([
            { name: 'Learning', path: '/learning' },
            back,
            { name: note.title, path: docPath('notes', note) },
          ]),
        ]}
      />
      <header className="px-5 pb-10 pt-10 md:px-10 md:pt-14">
        <div className="eyebrow mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-muted">
          <Link href={back.path} className="hover:text-fg">
            ← {back.name}
          </Link>
          {type && (
            <span className="text-accent">
              {type.emoji} {type.label}
            </span>
          )}
          {note.week && <span>{note.week}</span>}
          <StatusBadges
            status={note._status}
            visibility={note.visibility}
            publishedAt={note.publishedAt}
          />
          <EditLink collection="notes" id={note.id} />
        </div>
        <h1 className="max-w-5xl animate-fade-up text-[clamp(2.4rem,6vw,5.2rem)] font-medium leading-[0.98] tracking-[-0.04em] text-balance">
          {note.title}
        </h1>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-muted">
          {note.publishedAt && (
            <time dateTime={note.publishedAt} className="text-fg">
              {formatDate(note.publishedAt, 'weekday')}
            </time>
          )}
          {note.studyMinutes ? (
            <span>⏱ {formatMinutes(note.studyMinutes)} studied</span>
          ) : null}
          {note.wordCount ? <span>{note.wordCount} words</span> : null}
        </div>
        {(course || track || book || project) && (
          <div className="mt-5 flex flex-wrap gap-2">
            {course && (
              <Chip href={docPath('courses', course)}>
                {courseKindOf(course.kind)?.emoji ?? '🎓'}{' '}
                {course.code
                  ? `${course.code} · ${course.title}`
                  : course.title}
              </Chip>
            )}
            {track && (
              <Chip href={docPath('tracks', track)}>
                {track.emoji || '✳'} {track.title}
              </Chip>
            )}
            {book && (
              <Chip href={docPath('books', book)}>
                📖 {book.title}
                {book.author ? ` — ${book.author}` : ''}
              </Chip>
            )}
            {project && (
              <Chip href={docPath('projects', project)}>
                🧰 {project.title}
              </Chip>
            )}
          </div>
        )}
      </header>

      <div className="mx-auto max-w-184 px-5 md:px-0">
        {cover && (
          <MediaImage
            media={cover}
            priority
            sizes="(min-width: 768px) 46rem, 100vw"
            className="mb-10 rounded-2xl"
          />
        )}

        {takeaways.length ? (
          <aside className="mb-12 rounded-2xl bg-fg/4 p-6">
            <h2 className="eyebrow mb-4 text-accent">Key takeaways</h2>
            <ul className="space-y-2.5 text-lg leading-snug">
              {takeaways.map((t, i) => (
                <li key={i} className="flex gap-3">
                  <span className="text-accent" aria-hidden>
                    →
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </aside>
        ) : null}

        <RichText data={note.content} />

        {note.questions?.length ? (
          <section className="mt-12 rounded-2xl border border-line p-6">
            <h2 className="eyebrow mb-4 text-faint">Open questions</h2>
            <ul className="space-y-2.5">
              {note.questions.map((q, i) => (
                <li key={q.id ?? i} className="flex gap-3">
                  <span
                    className={q.answered ? 'text-accent' : 'text-faint'}
                    aria-label={q.answered ? 'Answered' : 'Still open'}
                  >
                    {q.answered ? '✓' : '?'}
                  </span>
                  <span
                    className={cn(
                      q.answered && 'text-muted line-through decoration-line',
                    )}
                  >
                    {q.text}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {note.links?.length ? (
          <section className="mt-10">
            <h2 className="eyebrow mb-3 text-faint">Resources</h2>
            <ul className="border-b border-line">
              {note.links.map((l, i) => (
                <li key={l.id ?? i} className="border-t border-line">
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-4 py-3 hover:text-accent"
                  >
                    <span>{l.label}</span>
                    <span
                      aria-hidden
                      className="text-muted transition-transform group-hover:translate-x-0.5"
                    >
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="mt-12 space-y-10">
          <TagList tags={note.tags} />
          <SaveOffline />
          <PrevNext
            previous={previous}
            next={next}
            base="/learning/notes"
            labels={
              course
                ? [
                    `Earlier in ${course.code || 'this course'}`,
                    `Later in ${course.code || 'this course'}`,
                  ]
                : ['Earlier', 'Later']
            }
          />
        </div>
      </div>
    </article>
  );
}
