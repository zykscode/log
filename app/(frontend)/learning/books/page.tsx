import { AuthorLinks, LearningNav } from '@/components/learning/Bits';
import { BookShelf } from '@/components/learning/Cards';
import { ListingSeo } from '@/components/ui/ListingSeo';
import { PageHeader, SectionHeading } from '@/components/ui/PageHeader';
import { Container, EmptyState } from '@/components/ui/Primitives';
import { getBooks } from '@/lib/learning';
import { buildMetadata } from '@/lib/metadata';
import { docPath } from '@/lib/urls';
import { plural } from '@/lib/utils';
import { getViewer } from '@/lib/viewer';
import type { Book } from '@/payload-types';

export const revalidate = 3600;

const DESCRIPTION =
  'What I’m reading, what I’ve read, and what’s next — with reviews and the passages worth keeping.';

export const generateMetadata = () =>
  buildMetadata({
    title: 'Books',
    description: DESCRIPTION,
    path: '/learning/books',
    kind: 'Learning',
  });

function byFinishYear(books: Book[]) {
  const years = new Map<string, Book[]>();
  for (const b of books) {
    const y = b.finishedAt?.slice(0, 4) ?? 'Undated';
    if (!years.has(y)) years.set(y, []);
    years.get(y)!.push(b);
  }
  return [...years.entries()].sort(([a], [b]) =>
    a === 'Undated' ? 1 : b === 'Undated' ? -1 : b.localeCompare(a),
  );
}

export default async function BooksPage() {
  const viewer = await getViewer();
  const books = await getBooks(viewer);
  const reading = books.filter((b) => b.status === 'reading');
  const finished = books.filter((b) => b.status === 'finished');
  const want = books.filter((b) => b.status === 'want');
  const abandoned = books.filter((b) => b.status === 'abandoned');
  const year = String(new Date().getFullYear());
  const readThisYear = finished.filter((b) =>
    b.finishedAt?.startsWith(year),
  ).length;

  return (
    <>
      <ListingSeo
        name="Books"
        path="/learning/books"
        description={DESCRIPTION}
        items={books.map((b) => ({ name: b.title, path: docPath('books', b) }))}
        crumbs={[
          { name: 'Learning', path: '/learning' },
          { name: 'Books', path: '/learning/books' },
        ]}
      />
      <PageHeader
        title="Books"
        kicker={`${plural(readThisYear, 'book')} read in ${year}`}
        description={DESCRIPTION}
        aside={
          viewer.isAuthor ? (
            <AuthorLinks links={[{ label: 'Book', collection: 'books' }]} />
          ) : undefined
        }
      />
      <LearningNav active="books" />
      <Container size="wide" className="space-y-20 pb-24">
        {!books.length && <EmptyState title="The shelf is empty for now" />}
        {reading.length > 0 && (
          <section>
            <SectionHeading title="Reading now" />
            <BookShelf books={reading} />
          </section>
        )}
        {byFinishYear(finished).map(([y, list]) => {
          const pages = list.reduce((n, b) => n + (b.pages ?? 0), 0);
          return (
            <section key={y}>
              <div className="mb-6 flex items-end justify-between gap-4 border-b border-line pb-3">
                <h2 className="text-2xl font-medium uppercase tracking-[-0.02em] md:text-3xl">
                  Read · {y}
                </h2>
                <p className="shrink-0 text-sm text-muted">
                  {plural(list.length, 'book')}
                  {pages ? ` · ${pages.toLocaleString('en-GB')} pages` : ''}
                </p>
              </div>
              <BookShelf books={list} />
            </section>
          );
        })}
        {want.length > 0 && (
          <section>
            <SectionHeading title="Want to read" />
            <BookShelf books={want} />
          </section>
        )}
        {abandoned.length > 0 && (
          <section>
            <SectionHeading title="Did not finish" />
            <BookShelf books={abandoned} />
          </section>
        )}
      </Container>
    </>
  );
}
