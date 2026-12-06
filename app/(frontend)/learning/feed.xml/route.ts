import { buildRss } from '@/lib/feed';

export const revalidate = 3600;

/** Public learning notes. */
export function GET() {
  return buildRss('learning', '/learning/feed.xml');
}
