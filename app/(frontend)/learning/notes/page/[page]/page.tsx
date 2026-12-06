import { notFound, redirect } from 'next/navigation';

import { NotesIndex } from '@/components/learning/NotesIndex';
import { buildMetadata } from '@/lib/metadata';

export const revalidate = 3600;

type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props) {
  const { page } = await params;
  return buildMetadata({
    title: `Learning notes — page ${page}`,
    path: `/learning/notes/page/${page}`,
    kind: 'Learning',
  });
}

export default async function NotesPaged({ params }: Props) {
  const n = Number((await params).page);
  if (!Number.isInteger(n) || n < 1) notFound();
  if (n === 1) redirect('/learning/notes');
  return <NotesIndex page={n} />;
}
