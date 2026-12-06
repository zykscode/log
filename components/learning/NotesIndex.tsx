import { notFound } from 'next/navigation';

import { Heatmap } from '@/components/content/Heatmap';
import { ListingSeo } from '@/components/ui/ListingSeo';
import { PageHeader } from '@/components/ui/PageHeader';
import { Container, EmptyState, Pagination } from '@/components/ui/Primitives';
import { getNotes, getStudyCalendar } from '@/lib/learning';
import { getSettings } from '@/lib/queries';
import { docPath } from '@/lib/urls';
import { formatDate, plural } from '@/lib/utils';
import { getViewer } from '@/lib/viewer';
import type { Note } from '@/payload-types';

import { AuthorLinks, LearningNav } from './Bits';
import { NoteRow } from './Cards';

export const NOTES_DESCRIPTION =
  'My learning journal — lecture notes, study sessions, summaries and things I learned today.';

function groupByMonth(notes: Note[]) {
  const groups: { key: string; label: string; items: Note[] }[] = [];
  for (const n of notes) {
    const date = n.publishedAt ?? n.createdAt;
    const key = date.slice(0, 7);
    let g = groups.find((x) => x.key === key);
    if (!g) {
      g = { key, label: formatDate(date, 'month'), items: [] };
      groups.push(g);
    }
    g.items.push(n);
  }
  return groups;
}

export async function NotesIndex({ page = 1 }: { page?: number }) {
  const viewer = await getViewer();
  const settings = await getSettings();
  const [notes, calendar] = await Promise.all([
    getNotes(viewer, { page, limit: settings.entriesPerPage ?? 20 }),
    page === 1 ? getStudyCalendar(viewer) : Promise.resolve(null),
  ]);
  if (page > 1 && page > notes.totalPages) notFound();
  const base = '/learning/notes';

  return (
    <>
      <ListingSeo
        name="Learning notes"
        path={page > 1 ? `${base}/page/${page}` : base}
        description={NOTES_DESCRIPTION}
        items={notes.docs.map((n) => ({
          name: n.title,
          path: docPath('notes', n),
        }))}
        crumbs={[
          { name: 'Learning', path: '/learning' },
          { name: 'Notes', path: base },
        ]}
        page={page}
        totalPages={notes.totalPages}
        base={base}
      />
      <PageHeader
        title="Notes"
        kicker={plural(notes.totalDocs, 'note')}
        description={NOTES_DESCRIPTION}
        aside={
          <div className="space-y-2">
            <a
              href="/learning/feed.xml"
              className="text-sm text-muted hover:text-fg"
            >
              ◉ RSS
            </a>
            {viewer.isAuthor && (
              <AuthorLinks links={[{ label: 'Note', collection: 'notes' }]} />
            )}
          </div>
        }
      />
      <LearningNav active="notes" />
      <Container size="wide" className="pb-24">
        {calendar && Object.keys(calendar).length > 0 && (
          <section
            aria-label="Study calendar"
            className="mb-14 rounded-2xl border border-line p-5 md:p-7"
          >
            <Heatmap days={calendar} label="learning notes" />
          </section>
        )}
        {notes.docs.length === 0 && (
          <EmptyState title="No notes yet">Check back soon.</EmptyState>
        )}
        {groupByMonth(notes.docs).map((g) => (
          <section key={g.key} className="mb-10">
            <h2 className="eyebrow mb-1 text-faint">{g.label}</h2>
            <div className="border-b border-line">
              {g.items.map((n) => (
                <NoteRow key={n.id} note={n} viewer={viewer} />
              ))}
            </div>
          </section>
        ))}
        <Pagination page={page} totalPages={notes.totalPages} base={base} />
      </Container>
    </>
  );
}
