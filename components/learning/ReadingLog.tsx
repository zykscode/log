'use client';

import { useMemo, useRef, useState, useSyncExternalStore } from 'react';

import { EmptyState } from '@/components/ui/Primitives';
import { areaOf, LEARNING_AREAS } from '@/lib/constants';
import { cn, dayKey, formatMinutes, plural } from '@/lib/utils';

import { LogEntry, type LogItem, shortDay } from './LogEntry';

/*
 * The whole log is sent once and searched in the browser, so typing filters
 * instantly. Filters live in the address bar (?q=…&area=…&view=…&show=…), so
 * a search can be bookmarked or shared and survives a reload.
 */

const PAGE = 40;

/* ---------------------------- URL state ---------------------------- */

const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener('popstate', cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('popstate', cb);
  };
}
const getSearch = () => window.location.search;
const getServerSearch = () => '';

function setParams(patch: Record<string, string | null>) {
  const p = new URLSearchParams(window.location.search);
  for (const [k, v] of Object.entries(patch)) {
    if (v) p.set(k, v);
    else p.delete(k);
  }
  const qs = p.toString();
  window.history.replaceState(
    null,
    '',
    `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`,
  );
  listeners.forEach((l) => l());
}

const noop = () => () => {};
const getToday = () => dayKey();
const getServerToday = () => null;

/* ----------------------------- dates ------------------------------ */

const asDate = (day: string) => new Date(`${day}T12:00:00Z`);
const addDays = (day: string, n: number) => {
  const d = asDate(day);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
/** The Monday on or before `day`. */
const weekOf = (day: string) =>
  addDays(day, -((asDate(day).getUTCDay() + 6) % 7));
const fmt = (day: string, o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { ...o, timeZone: 'UTC' }).format(
    asDate(day),
  );

function dayTitle(day: string, today: string | null) {
  if (day === today)
    return {
      title: 'Today',
      sub: fmt(day, { weekday: 'long', day: 'numeric', month: 'long' }),
    };
  if (today && day === addDays(today, -1))
    return {
      title: 'Yesterday',
      sub: fmt(day, { weekday: 'long', day: 'numeric', month: 'long' }),
    };
  const sameYear = !today || day.slice(0, 4) === today.slice(0, 4);
  return {
    title: fmt(day, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      ...(sameYear ? {} : { year: 'numeric' }),
    }),
  };
}

function weekTitle(start: string, today: string | null) {
  const end = addDays(start, 6);
  const range = `${shortDay(start)} – ${shortDay(end)}${
    today && end.slice(0, 4) === today.slice(0, 4) ? '' : ` ${end.slice(0, 4)}`
  }`;
  if (today && start === weekOf(today))
    return { title: 'This week', sub: range };
  if (today && start === addDays(weekOf(today), -7))
    return { title: 'Last week', sub: range };
  return {
    title: `Week of ${fmt(start, { day: 'numeric', month: 'long' })}`,
    sub: range,
  };
}

/* ----------------------------- search ----------------------------- */

const SHOW = [
  { value: '', label: 'Everything' },
  { value: 'source', label: 'Sources' },
  { value: 'note', label: 'Notes' },
] as const;
const VIEWS = [
  { value: 'day', label: 'Daily' },
  { value: 'week', label: 'Weekly' },
] as const;

function haystack(i: LogItem) {
  return [
    i.title,
    i.byline,
    i.typeLabel,
    areaOf(i.area)?.label,
    ...i.links.map((l) => l.label),
    ...i.takeaways,
    i.summary,
    ...i.tags,
  ]
    .filter(Boolean)
    .join('\n')
    .toLowerCase();
}

type Group = {
  key: string;
  title: string;
  sub?: string;
  items: LogItem[];
};

function statsOf(items: LogItem[]) {
  let sources = 0;
  let notes = 0;
  let takeaways = 0;
  let minutes = 0;
  for (const i of items) {
    if (i.kind === 'source') sources++;
    else notes++;
    takeaways += i.takeaways.length;
    minutes += i.minutes ?? 0;
  }
  return [
    sources && plural(sources, 'source'),
    notes && plural(notes, 'note'),
    takeaways && plural(takeaways, 'takeaway'),
    minutes && formatMinutes(minutes),
  ].filter(Boolean) as string[];
}

function toMarkdown(group: Group) {
  const origin = window.location.origin;
  const lines = [`## ${group.title}${group.sub ? ` (${group.sub})` : ''}`, ''];
  for (const i of group.items) {
    const href = i.href ? (i.external ? i.href : `${origin}${i.href}`) : null;
    const meta = [i.typeLabel, i.byline, ...i.links.map((l) => l.label)]
      .filter(Boolean)
      .join(' · ');
    lines.push(`- ${href ? `[${i.title}](${href})` : i.title} — ${meta}`);
    for (const t of i.takeaways) lines.push(`  - ${t}`);
  }
  return lines.join('\n');
}

/* ---------------------------- component --------------------------- */

export function ReadingLog({ items }: { items: LogItem[] }) {
  const search = useSyncExternalStore(subscribe, getSearch, getServerSearch);
  const today = useSyncExternalStore(noop, getToday, getServerToday);
  const [limit, setLimit] = useState(PAGE);
  const [copied, setCopied] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const params = new URLSearchParams(search);
  const q = params.get('q') ?? '';
  const area = params.get('area') ?? '';
  const show = params.get('show') ?? '';
  const view = params.get('view') === 'day' ? 'day' : 'week';

  const update = (patch: Record<string, string | null>) => {
    setLimit(PAGE);
    setParams(patch);
  };

  const indexed = useMemo(
    () => items.map((item) => ({ item, text: haystack(item) })),
    [items],
  );
  const words = useMemo(
    () => q.toLowerCase().split(/\s+/).filter(Boolean),
    [q],
  );

  // Everything matching the words and type; the area chips count from this.
  const matching = useMemo(
    () =>
      indexed
        .filter(
          ({ item, text }) =>
            (!show || item.kind === show) &&
            words.every((w) => text.includes(w)),
        )
        .map(({ item }) => item),
    [indexed, show, words],
  );
  const results = area ? matching.filter((i) => i.area === area) : matching;

  const groups = useMemo(() => {
    const out: Group[] = [];
    for (const item of results) {
      const key = view === 'day' ? item.day : weekOf(item.day);
      let g = out.at(-1);
      if (!g || g.key !== key) {
        const t = view === 'day' ? dayTitle(key, today) : weekTitle(key, today);
        g = { key, ...t, items: [] };
        out.push(g);
      }
      g.items.push(item);
    }
    return out;
  }, [results, view, today]);

  const copy = async (group: Group) => {
    try {
      await navigator.clipboard.writeText(toMarkdown(group));
      setCopied(group.key);
      setTimeout(() => setCopied((c) => (c === group.key ? null : c)), 2000);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };

  const filtered = Boolean(q || area || show);

  // “Show more” pages through entries, not groups: the last group shown may
  // be cut short, but its header still counts the whole day or week.
  const page: (Group & { visible: LogItem[] })[] = [];
  let left = limit;
  for (const g of groups) {
    if (left <= 0) break;
    const visible = g.items.slice(0, left);
    left -= visible.length;
    page.push({ ...g, visible });
  }

  return (
    <div>
      <div className="space-y-4">
        <div className="relative">
          <span
            aria-hidden
            className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-faint"
          >
            ⌕
          </span>
          <input
            ref={input}
            type="search"
            value={q}
            onChange={(e) => update({ q: e.target.value || null })}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && q) {
                e.preventDefault();
                update({ q: null });
              }
            }}
            placeholder="Search titles, takeaways, courses, authors, tags…"
            aria-label="Search the reading log"
            className="h-14 w-full rounded-full border border-line bg-canvas/60 pl-12 pr-6 text-lg outline-none placeholder:text-faint focus:border-fg"
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Area">
            {[{ value: '', label: 'All', emoji: '' }, ...LEARNING_AREAS].map(
              (a) => {
                const count = a.value
                  ? matching.filter((i) => i.area === a.value).length
                  : matching.length;
                const on = area === a.value;
                return (
                  <button
                    key={a.value || 'all'}
                    type="button"
                    aria-pressed={on}
                    onClick={() => update({ area: a.value || null })}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 transition-colors',
                      on
                        ? 'border-fg bg-fg text-canvas'
                        : 'border-line text-muted hover:border-fg hover:text-fg',
                    )}
                  >
                    {a.emoji && <span aria-hidden>{a.emoji}</span>}
                    {a.label}
                    <span className={on ? 'opacity-70' : 'text-faint'}>
                      {count}
                    </span>
                  </button>
                );
              },
            )}
          </div>

          <Segmented
            label="Show"
            value={show}
            options={SHOW}
            onChange={(v) => update({ show: v || null })}
          />
          <Segmented
            label="Group by"
            value={view}
            options={VIEWS}
            onChange={(v) => update({ view: v === 'week' ? null : v })}
          />
        </div>

        <p className="text-sm text-muted" aria-live="polite">
          {filtered
            ? `${plural(results.length, 'match', 'matches')} of ${items.length}`
            : `${plural(items.length, 'entry', 'entries')}`}
          {filtered && (
            <button
              type="button"
              onClick={() => {
                update({ q: null, area: null, show: null });
                input.current?.focus();
              }}
              className="ml-3 text-accent hover:underline"
            >
              Clear
            </button>
          )}
        </p>
      </div>

      {!items.length ? (
        <div className="mt-10">
          <EmptyState title="Nothing logged yet">
            Sources you log, and learning notes with takeaways, show up here by
            day and by week.
          </EmptyState>
        </div>
      ) : !results.length ? (
        <div className="mt-10">
          <EmptyState title="No matches">
            Try fewer words, or{' '}
            <button
              type="button"
              className="text-accent hover:underline"
              onClick={() => update({ q: null, area: null, show: null })}
            >
              clear the filters
            </button>
            .
          </EmptyState>
        </div>
      ) : (
        <div className="mt-8 space-y-12">
          {page.map((g) => {
            const stats = statsOf(g.items);
            return (
              <section key={g.key} aria-labelledby={`g-${g.key}`}>
                <header className="sticky top-16 z-10 -mx-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 bg-panel/95 px-3 py-3 backdrop-blur-sm md:top-20">
                  <div className="flex flex-wrap items-baseline gap-x-3">
                    <h2
                      id={`g-${g.key}`}
                      className="text-2xl font-medium tracking-[-0.02em]"
                    >
                      {g.title}
                    </h2>
                    {g.sub && (
                      <span className="text-sm text-muted">{g.sub}</span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-3 text-xs text-muted">
                    <span>{stats.join(' · ')}</span>
                    <button
                      type="button"
                      onClick={() => copy(g)}
                      title="Copy this list as Markdown"
                      className="rounded-full border border-line px-2.5 py-0.5 transition-colors hover:border-fg hover:text-fg"
                    >
                      {copied === g.key ? 'Copied ✓' : 'Copy'}
                    </button>
                  </div>
                </header>
                <div className="border-b border-line">
                  {g.visible.map((item) => (
                    <LogEntry
                      key={item.id}
                      item={item}
                      words={words}
                      showDate={view === 'week'}
                    />
                  ))}
                </div>
              </section>
            );
          })}
          {results.length > limit && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setLimit((l) => l + PAGE)}
                className="rounded-full border border-line px-6 py-3 text-sm transition-colors hover:border-fg"
              >
                Show more · {results.length - limit} left
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T | string;
  options: readonly { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-full border border-line p-0.5"
    >
      {options.map((o) => (
        <button
          key={o.value || 'all'}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'rounded-full px-3.5 py-1 transition-colors',
            value === o.value
              ? 'bg-fg text-canvas'
              : 'text-muted hover:text-fg',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
