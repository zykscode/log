import { Heatmap } from '@/components/content/Heatmap';
import { AuthorLinks, LearningNav } from '@/components/learning/Bits';
import { CourseRow, NoteList } from '@/components/learning/Cards';
import { ListingSeo } from '@/components/ui/ListingSeo';
import { PageHeader, SectionHeading } from '@/components/ui/PageHeader';
import { Container, EmptyState } from '@/components/ui/Primitives';
import {
  getCourses,
  getNotes,
  getStudyCalendar,
  groupByYearAndTerm,
  type YearGroup,
} from '@/lib/learning';
import { buildMetadata } from '@/lib/metadata';
import { docPath } from '@/lib/urls';
import { plural } from '@/lib/utils';
import { getViewer } from '@/lib/viewer';

export const revalidate = 3600;

const DESCRIPTION =
  'Every class I take, term by term: what each course covers, how it went, and the notes I take along the way.';

export const generateMetadata = () =>
  buildMetadata({
    title: 'Academics',
    description: DESCRIPTION,
    path: '/learning/academics',
    kind: 'Learning',
  });

function YearSection({ group, first }: { group: YearGroup; first: boolean }) {
  const summary = [
    plural(group.total, 'course'),
    group.credits ? plural(group.credits, 'credit') : null,
    group.completed ? `${group.completed} completed` : null,
  ].filter(Boolean);
  return (
    <section aria-labelledby={`year-${group.year}`}>
      <div className="mb-8 flex flex-col gap-2 border-b border-line pb-4 md:flex-row md:items-end md:justify-between">
        <h2
          id={`year-${group.year}`}
          className={
            first
              ? 'display text-[clamp(2.8rem,8vw,6rem)]'
              : 'display text-[clamp(2rem,5vw,3.6rem)]'
          }
        >
          {group.year}
        </h2>
        <p className="text-sm text-muted md:pb-2">{summary.join(' · ')}</p>
      </div>
      {group.terms.map((t) => (
        <div key={t.term} className="mb-12 last:mb-0">
          <h3 className="eyebrow mb-1 text-accent">{t.term}</h3>
          <div className="border-b border-line">
            {t.courses.map((c) => (
              <CourseRow key={c.id} course={c} />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

export default async function AcademicsPage() {
  const viewer = await getViewer();
  const courses = await getCourses(viewer, { kind: 'academic' });
  const years = groupByYearAndTerm(courses);
  const ids = courses.map((c) => c.id);
  const [notes, calendar] = await Promise.all([
    getNotes(viewer, { courses: ids, limit: 10 }),
    getStudyCalendar(viewer, { courses: ids }),
  ]);
  const [current, ...earlier] = years;

  return (
    <>
      <ListingSeo
        name="Academics"
        path="/learning/academics"
        description={DESCRIPTION}
        items={courses.map((c) => ({
          name: c.code ? `${c.code} — ${c.title}` : c.title,
          path: docPath('courses', c),
        }))}
        crumbs={[
          { name: 'Learning', path: '/learning' },
          { name: 'Academics', path: '/learning/academics' },
        ]}
      />
      <PageHeader
        title="Academics"
        kicker={
          current
            ? `${current.year} · ${plural(current.total, 'course')}`
            : 'School & university'
        }
        description={DESCRIPTION}
        aside={
          viewer.isAuthor ? (
            <AuthorLinks
              links={[
                { label: 'Course', collection: 'courses' },
                { label: 'Note', collection: 'notes' },
              ]}
            />
          ) : undefined
        }
      />
      <LearningNav active="academics" />

      <Container size="wide" className="space-y-24 pb-24">
        {!current && (
          <EmptyState title="No courses yet">
            Courses appear here, grouped by academic year and term.
          </EmptyState>
        )}

        {current && <YearSection group={current} first />}

        {(notes.docs.length > 0 || Object.keys(calendar).length > 0) && (
          <section>
            <SectionHeading
              title="Study journal"
              href="/learning/notes"
              linkLabel="All notes"
            />
            {Object.keys(calendar).length > 0 && (
              <div className="mb-10 rounded-2xl border border-line p-5 md:p-7">
                <Heatmap days={calendar} label="class notes" />
              </div>
            )}
            <NoteList notes={notes.docs} viewer={viewer} />
          </section>
        )}

        {earlier.map((g) => (
          <YearSection key={g.year} group={g} first={false} />
        ))}
      </Container>
    </>
  );
}
