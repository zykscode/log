import { AuthorLinks, LearningNav } from '@/components/learning/Bits';
import { ReadingLog } from '@/components/learning/ReadingLog';
import { ListingSeo } from '@/components/ui/ListingSeo';
import { PageHeader } from '@/components/ui/PageHeader';
import { Container } from '@/components/ui/Primitives';
import { getLearningLog } from '@/lib/learning';
import { buildMetadata } from '@/lib/metadata';
import { plural } from '@/lib/utils';
import { getViewer } from '@/lib/viewer';

export const revalidate = 3600;

const DESCRIPTION =
  'Everything I read, watch and listen to — for school and for fun — with the takeaways worth keeping. Search it, or browse it day by day and week by week.';

export const generateMetadata = () =>
  buildMetadata({
    title: 'Reading log',
    description: DESCRIPTION,
    path: '/learning/log',
    kind: 'Learning',
  });

export default async function ReadingLogPage() {
  const viewer = await getViewer();
  const items = await getLearningLog(viewer);
  const takeaways = items.reduce((n, i) => n + i.takeaways.length, 0);
  const sources = items.filter((i) => i.kind === 'source').length;

  return (
    <>
      <ListingSeo
        name="Reading log"
        path="/learning/log"
        description={DESCRIPTION}
        items={items
          .filter((i) => i.href && !i.external)
          .slice(0, 50)
          .map((i) => ({ name: i.title, path: i.href! }))}
        crumbs={[
          { name: 'Learning', path: '/learning' },
          { name: 'Reading log', path: '/learning/log' },
        ]}
      />
      <PageHeader
        title="Reading log"
        kicker={`${plural(sources, 'source')} · ${plural(takeaways, 'takeaway')}`}
        description={DESCRIPTION}
        aside={
          viewer.isAuthor ? (
            <AuthorLinks
              links={[
                { label: 'Log what you read', href: '/learning/log/new' },
                { label: 'Note', collection: 'notes' },
              ]}
            />
          ) : undefined
        }
      />
      <LearningNav active="log" />
      <Container size="default" className="pb-24">
        <ReadingLog items={items} />
      </Container>
    </>
  );
}
