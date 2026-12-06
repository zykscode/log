import {
  NOTES_DESCRIPTION,
  NotesIndex,
} from '@/components/learning/NotesIndex';
import { buildMetadata } from '@/lib/metadata';

export const revalidate = 3600;

export const generateMetadata = () =>
  buildMetadata({
    title: 'Learning notes',
    description: NOTES_DESCRIPTION,
    path: '/learning/notes',
    kind: 'Learning',
  });

export default function NotesPage() {
  return <NotesIndex />;
}
