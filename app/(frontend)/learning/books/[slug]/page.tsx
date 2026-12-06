import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';

import { Stars, StatusPill } from '@/components/learning/Bits';
import { BookCover, NoteList } from '@/components/learning/Cards';
import { RichText } from '@/components/rich-text/RichText';
import { EditLink } from '@/components/site/AuthorBar';
import { SaveOffline } from '@/components/site/Pwa';
import { SectionHeading } from '@/components/ui/PageHeader';
import { ButtonLink, StatusBadges, TagList } from '@/components/ui/Primitives';
import { BOOK_FORMATS, BOOK_STATUS, labelOf } from '@/lib/constants';
import { bookLd, breadcrumbsLd, JsonLd } from '@/lib/jsonld';
import { getBook, getNotes, shown } from '@/lib/learning';
import { buildMetadata } from '@/lib/metadata';
import {
  fallbackExcerpt,
  getPublicSlugs,
  getRedirectFor,
  getSettings,
} from '@/lib/queries';
import { docPath } from '@/lib/urls';
import { formatDate } from '@/lib/utils';
import { getViewer } from '@/lib/viewer';
import type { Media } from '@/payload-types';

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPublicSlugs('books')).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const book = await getBook((await params).slug, await getViewer());
  if (!book) return {};
  return buildMetadata({
    title: book.author ? `${book.title} by ${book.author}` : book.title,
    description: book.summary || fallbackExcerpt(book),
    path: docPath('books', book),
    meta: book.meta,
    image: book.coverImage as Media,
    kind: 'Book',
    noindex: book.visibility === 'unlisted',
    tags: (book.tags ?? []).flatMap((t) =>
      typeof t === 'object' && t ? [t.title] : [],
    ),
  });
}

export default async function BookPage({ params }: Props) {
  const { slug } = await params;
  const viewer = await getViewer();
  const book = await getBook(slug, viewer);
  if (!book) {
    const to = await getRedirectFor(`/learning/books/${slug}`);
    if (to) permanentRedirect(to);
    notFound();
  }
  const [notes, settings] = await Promise.all([
    getNotes(viewer, { book: book.id, limit: 100 }),
    getSettings(),
  ]);
  const course = shown(book.course, viewer);
  const track = shown(book.track, viewer);
  const facts = [
    book.startedAt && ['Started', formatDate(book.startedAt, 'short')],
    book.finishedAt && ['Finished', formatDate(book.finishedAt, 'short')],
    book.format && ['Format', labelOf(BOOK_FORMATS, book.format)],
    book.pages && ['Pages', book.pages.toLocaleString('en-GB')],
  ].filter(Boolean) as [string, string][];

  return (
    <article className="pb-24">
      <JsonLd
        data={[
          bookLd(book, settings),
          breadcrumbsLd([
            { name: 'Learning', path: '/learning' },
            { name: 'Books', path: '/learning/books' },
            { name: book.title, path: docPath('books', book) },
          ]),
        ]}
      />
      <header className="grid gap-10 px-5 pb-12 pt-10 md:grid-cols-[minmax(12rem,18rem)_1fr] md:gap-14 md:px-10 md:pt-14">
        <div className="max-w-[16rem] md:max-w-none">
          <BookCover book={book} size="lg" priority />
        </div>
        <div className="min-w-0 self-end">
          <div className="eyebrow mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-muted">
            <Link href="/learning/books" className="hover:text-fg">
              ← Books
            </Link>
            <StatusPill
              value={book.status}
              label={labelOf(BOOK_STATUS, book.status)}
            />
            {book.favourite && <span className="text-accent">♥ Favourite</span>}
            <StatusBadges
              status={book._status}
              visibility={book.visibility}
              publishedAt={book.publishedAt}
            />
            <EditLink collection="books" id={book.id} />
          </div>
          <h1 className="max-w-4xl animate-fade-up text-[clamp(2.4rem,6vw,5.2rem)] font-medium leading-[0.98] tracking-[-0.04em] text-balance">
            {book.title}
          </h1>
          {book.author && (
            <p className="mt-3 text-xl text-muted md:text-2xl">
              by {book.author}
            </p>
          )}
          <Stars rating={book.rating} className="mt-4 block text-2xl" />
          {book.summary && (
            <p className="mt-6 max-w-2xl text-xl leading-relaxed text-fg/85">
              {book.summary}
            </p>
          )}
          {facts.length > 0 && (
            <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 text-sm">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="eyebrow text-[0.62rem] text-faint">{k}</dt>
                  <dd className="mt-1">{v}</dd>
                </div>
              ))}
            </dl>
          )}
          {(course || track) && (
            <p className="mt-6 text-muted">
              {course && (
                <>
                  Read for{' '}
                  <Link
                    href={docPath('courses', course)}
                    className="text-fg underline decoration-line underline-offset-4 hover:decoration-fg"
                  >
                    {course.code || course.title}
                  </Link>
                </>
              )}
              {course && track && ' · '}
              {track && (
                <>
                  Part of{' '}
                  <Link
                    href={docPath('tracks', track)}
                    className="text-fg underline decoration-line underline-offset-4 hover:decoration-fg"
                  >
                    {track.emoji} {track.title}
                  </Link>
                </>
              )}
            </p>
          )}
          {book.link && (
            <div className="mt-8">
              <ButtonLink href={book.link} variant="outline">
                Find this book
              </ButtonLink>
            </div>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-[46rem] px-5 md:px-0">
        {book.content ? <RichText data={book.content} /> : null}

        {book.highlights?.length ? (
          <section className="mt-14">
            <h2 className="eyebrow mb-6 text-accent">Highlights</h2>
            <ul className="space-y-8">
              {book.highlights.map((h, i) => (
                <li key={h.id ?? i}>
                  <figure className="border-l-2 border-accent pl-5">
                    <blockquote className="whitespace-pre-line text-xl leading-relaxed">
                      {h.quote}
                    </blockquote>
                    {h.location && (
                      <figcaption className="mt-2 text-sm text-faint">
                        {h.location}
                      </figcaption>
                    )}
                  </figure>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      {notes.docs.length > 0 && (
        <section className="mx-auto mt-20 max-w-[90rem] px-5 md:px-10">
          <SectionHeading title={`Reading notes · ${notes.totalDocs}`} />
          <NoteList notes={notes.docs} viewer={viewer} />
        </section>
      )}

      <div className="mx-auto mt-16 max-w-[46rem] space-y-10 px-5 md:px-0">
        <TagList tags={book.tags} />
        <SaveOffline />
      </div>
    </article>
  );
}
