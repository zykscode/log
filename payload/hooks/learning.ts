import type { CollectionBeforeChangeHook } from 'payload';

const idOf = (v: unknown): number | string | null =>
  v && typeof v === 'object'
    ? ((v as { id?: number | string }).id ?? null)
    : ((v as number | string | null | undefined) ?? null);

/**
 * Academic vs personal is worked out from what an entry links to: a school
 * course makes it academic; a learning track or a non-academic course makes
 * it personal. Without links the author's own choice is kept.
 */
export const deriveArea: CollectionBeforeChangeHook = async ({
  data,
  originalDoc,
  req,
}) => {
  if (!data) return data;
  const course = idOf('course' in data ? data.course : originalDoc?.course);
  const track = idOf('track' in data ? data.track : originalDoc?.track);
  if (course) {
    const found = await req.payload.findByID({
      collection: 'courses',
      id: course,
      depth: 0,
      draft: true,
      disableErrors: true,
      overrideAccess: true,
      select: { kind: true },
      req,
    });
    if (found) {
      return {
        ...data,
        area: found.kind === 'academic' ? 'academic' : 'personal',
      };
    }
  }
  if (track) return { ...data, area: 'personal' };
  return data;
};

/** Plain-text copy of a reading-log entry for site search. */
export const sourceSearchText: CollectionBeforeChangeHook = ({
  data,
  originalDoc,
}) => {
  if (!data) return data;
  const pick = (k: string) =>
    (k in data ? data[k] : originalDoc?.[k]) as string | null | undefined;
  return {
    ...data,
    searchText: [pick('title'), pick('author'), pick('url'), pick('takeaways')]
      .filter(Boolean)
      .join('\n')
      .slice(0, 20_000),
  };
};
