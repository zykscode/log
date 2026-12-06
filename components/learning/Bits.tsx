import Link from 'next/link';

import { cn } from '@/lib/utils';

export type LearningSection =
  'overview' | 'log' | 'academics' | 'courses' | 'notes' | 'books';

const SECTIONS: { key: LearningSection; label: string; href: string }[] = [
  { key: 'overview', label: 'Overview', href: '/learning' },
  { key: 'log', label: 'Reading log', href: '/learning/log' },
  { key: 'academics', label: 'Academics', href: '/learning/academics' },
  { key: 'courses', label: 'Courses', href: '/learning/courses' },
  { key: 'notes', label: 'Notes', href: '/learning/notes' },
  { key: 'books', label: 'Books', href: '/learning/books' },
];

/** Tabs that tie the learning pages together. */
export function LearningNav({ active }: { active?: LearningSection }) {
  return (
    <nav aria-label="Learning" className="mb-12 px-5 md:px-10">
      <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
        {SECTIONS.map((s) => (
          <li key={s.key} className="shrink-0">
            <Link
              href={s.href}
              aria-current={active === s.key ? 'page' : undefined}
              className={cn(
                'inline-flex rounded-full border px-4 py-2 text-sm transition-colors',
                active === s.key
                  ? 'border-fg bg-fg text-canvas'
                  : 'border-line text-muted hover:border-fg hover:text-fg',
              )}
            >
              {s.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Progress({
  done,
  total,
  className,
  label = true,
}: {
  done: number;
  total: number;
  className?: string;
  label?: boolean;
}) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label={`${done} of ${total} done`}
        className="h-1.5 flex-1 overflow-hidden rounded-full bg-fg/10"
      >
        <div
          className="h-full rounded-full bg-accent"
          style={{ width: `${pct}%` }}
        />
      </div>
      {label && (
        <span className="shrink-0 text-xs tabular-nums text-muted">
          {done}/{total}
        </span>
      )}
    </div>
  );
}

const ACTIVE = new Set(['in-progress', 'reading', 'learning', 'practising']);
const DONE = new Set(['completed', 'finished', 'comfortable']);
const STOPPED = new Set(['paused', 'dropped', 'abandoned']);

/** Status of a course, book or track. */
export function StatusPill({ value, label }: { value: string; label: string }) {
  const tone = ACTIVE.has(value)
    ? 'active'
    : DONE.has(value)
      ? 'done'
      : STOPPED.has(value)
        ? 'stopped'
        : 'planned';
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.68rem] font-medium uppercase tracking-wider',
        tone === 'active' && 'bg-accent/10 text-accent',
        tone === 'done' && 'bg-fg/10 text-fg',
        tone === 'planned' && 'border border-line text-muted',
        tone === 'stopped' && 'border border-dashed border-line text-faint',
      )}
    >
      {tone === 'active' && (
        <span className="size-1.5 rounded-full bg-accent" aria-hidden />
      )}
      {tone === 'done' && <span aria-hidden>✓</span>}
      {label}
    </span>
  );
}

export function Stars({
  rating,
  className,
}: {
  rating?: string | number | null;
  className?: string;
}) {
  const n = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  if (!n) return null;
  return (
    <span
      className={cn('tracking-[0.12em] text-accent', className)}
      role="img"
      aria-label={`Rated ${n} out of 5`}
    >
      {'★'.repeat(n)}
      <span className="text-fg/15">{'★'.repeat(5 - n)}</span>
    </span>
  );
}

/** Small link to a related course/track/book — sits above a card's overlay link. */
export function Chip({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="relative z-10 inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-0.5 text-xs text-muted transition-colors hover:border-fg hover:text-fg"
    >
      {children}
    </Link>
  );
}

export function StatTiles({
  items,
}: {
  items: { value: React.ReactNode; label: string }[];
}) {
  if (!items.length) return null;
  return (
    <dl
      className={cn(
        'grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line',
        items.length >= 4 && 'md:grid-cols-4',
        items.length === 3 && 'md:grid-cols-3',
      )}
    >
      {items.map((s) => (
        <div key={s.label} className="flex flex-col-reverse bg-panel p-5">
          <dt className="mt-1 text-sm text-muted">{s.label}</dt>
          <dd className="display text-[clamp(2.4rem,5vw,3.8rem)] text-accent">
            {s.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export const NEW_LEARNING = [
  { label: 'Log what you read', href: '/learning/log/new' },
  { label: 'Note', collection: 'notes' },
  { label: 'Course', collection: 'courses' },
  { label: 'Book', collection: 'books' },
  { label: 'Learning track', collection: 'tracks' },
];

/** “+ New …” links into the admin, shown only to the author. */
export function AuthorLinks({
  links,
}: {
  links: { label: string; collection?: string; href?: string }[];
}) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {links.map((l) => (
        <a
          key={l.href ?? l.collection}
          href={l.href ?? `/admin/collections/${l.collection}/create`}
          className="text-accent hover:underline"
        >
          + {l.label}
        </a>
      ))}
    </div>
  );
}
