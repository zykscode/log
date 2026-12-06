import { AuthorLinks, LearningNav } from '@/components/learning/Bits';
import { CourseRow } from '@/components/learning/Cards';
import { ListingSeo } from '@/components/ui/ListingSeo';
import { PageHeader, SectionHeading } from '@/components/ui/PageHeader';
import { Container, EmptyState } from '@/components/ui/Primitives';
import { COURSE_STATUS } from '@/lib/constants';
import { getCourses } from '@/lib/learning';
import { buildMetadata } from '@/lib/metadata';
import { docPath } from '@/lib/urls';
import { plural } from '@/lib/utils';
import { getViewer } from '@/lib/viewer';

export const revalidate = 3600;

const DESCRIPTION =
  'Every course I’ve taken or am taking — university classes, online courses, certifications and workshops.';

export const generateMetadata = () =>
  buildMetadata({
    title: 'Courses',
    description: DESCRIPTION,
    path: '/learning/courses',
    kind: 'Learning',
  });

export default async function CoursesPage() {
  const viewer = await getViewer();
  const courses = await getCourses(viewer);
  const groups = COURSE_STATUS.map((s) => ({
    ...s,
    courses: courses.filter((c) => c.status === s.value),
  })).filter((g) => g.courses.length);

  return (
    <>
      <ListingSeo
        name="Courses"
        path="/learning/courses"
        description={DESCRIPTION}
        items={courses.map((c) => ({
          name: c.title,
          path: docPath('courses', c),
        }))}
        crumbs={[
          { name: 'Learning', path: '/learning' },
          { name: 'Courses', path: '/learning/courses' },
        ]}
      />
      <PageHeader
        title="Courses"
        kicker={plural(courses.length, 'course')}
        description={DESCRIPTION}
        aside={
          viewer.isAuthor ? (
            <AuthorLinks links={[{ label: 'Course', collection: 'courses' }]} />
          ) : undefined
        }
      />
      <LearningNav active="courses" />
      <Container size="wide" className="space-y-20 pb-24">
        {!groups.length && <EmptyState title="No courses yet" />}
        {groups.map((g) => (
          <section key={g.value}>
            <SectionHeading title={`${g.label} · ${g.courses.length}`} />
            <div className="border-b border-line">
              {g.courses.map((c) => (
                <CourseRow key={c.id} course={c} showTerm />
              ))}
            </div>
          </section>
        ))}
      </Container>
    </>
  );
}
