import Link from 'next/link';

import { Badge } from '@/components/ui/Primitives';
import { areaOf, type LearningArea } from '@/lib/constants';
import { formatMinutes } from '@/lib/utils';

/** One row of the reading log: a source you logged, or a learning note. */
export type LogItem = {
  /** "s12" for a source, "n5" for a note — also the element id. */
  id: string;
  kind: 'source' | 'note';
  emoji: string;
  typeLabel: string;
  title: string;
  /** The source's own link, or the note's page. */
  href: string | null;
  external: boolean;
  /** Author / publisher · domain */
  byline?: string;
  /** YYYY-MM-DD in the site's time zone. */
  day: string;
  area: LearningArea;
  links: { label: string; href: string }[];
  takeaways: string[];
  /** Shown when there are no takeaways (a note's opening lines). */
  summary?: string;
  minutes?: number;
  tags: string[];
  isPrivate?: boolean;
  isDraft?: boolean;
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Wraps every search word found in `text` in <mark>. */
export function Highlight({ text, words }: { text: string; words?: string[] }) {
  if (!words?.length) return <>{text}</>;
  const parts = text.split(
    new RegExp(`(${words.map(escapeRe).join('|')})`, 'gi'),
  );
  return (
    <>
      {parts.map((part, i) =>
        i % 2 ? (
          <mark key={i} className="rounded-sm bg-accent/25 text-fg">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

/** "Sat 5 Dec" from "2026-12-05" — the same on server and browser. */
export function shortDay(day: string) {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${day}T12:00:00Z`));
}

export function LogEntry({
  item,
  words,
  showDate = true,
}: {
  item: LogItem;
  words?: string[];
  showDate?: boolean;
}) {
  const area = areaOf(item.area);
  const title = <Highlight text={item.title} words={words} />;
  return (
    <article
      id={item.id}
      className="grid scroll-mt-40 gap-x-6 gap-y-1.5 border-t border-line py-5 sm:grid-cols-[7rem_1fr]"
    >
      <div className="flex flex-wrap items-baseline gap-x-2 text-xs text-muted sm:flex-col sm:gap-1 sm:pt-1">
        {showDate && (
          <time dateTime={item.day} className="font-medium text-fg">
            {shortDay(item.day)}
          </time>
        )}
        <span>
          {item.emoji} {item.typeLabel}
        </span>
      </div>
      <div className="min-w-0">
        <h3 className="text-lg font-medium leading-snug tracking-[-0.01em] md:text-xl">
          {!item.href ? (
            title
          ) : item.external ? (
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-accent"
            >
              {title}
              <span aria-hidden className="ml-1.5 text-sm text-muted">
                ↗
              </span>
            </a>
          ) : (
            <Link href={item.href} className="hover:text-accent">
              {title}
            </Link>
          )}
        </h3>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
          {item.byline && (
            <span>
              <Highlight text={item.byline} words={words} />
            </span>
          )}
          {area && (
            <span>
              {area.emoji} {area.label}
            </span>
          )}
          {item.links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full border border-line px-2 py-0.5 transition-colors hover:border-fg hover:text-fg"
            >
              <Highlight text={l.label} words={words} />
            </Link>
          ))}
          {item.minutes ? <span>⏱ {formatMinutes(item.minutes)}</span> : null}
          {item.tags.map((t) => (
            <span key={t} className="text-faint">
              #<Highlight text={t} words={words} />
            </span>
          ))}
          {item.isDraft && <Badge tone="warn">Draft</Badge>}
          {item.isPrivate && <Badge tone="accent">🔒 Private</Badge>}
        </div>
        {item.takeaways.length > 0 ? (
          <ul className="mt-3 space-y-1.5">
            {item.takeaways.map((t, i) => (
              <li key={i} className="flex gap-2.5 leading-snug">
                <span className="text-accent" aria-hidden>
                  →
                </span>
                <span>
                  <Highlight text={t} words={words} />
                </span>
              </li>
            ))}
          </ul>
        ) : item.summary ? (
          <p className="mt-2 line-clamp-2 text-sm text-muted">
            <Highlight text={item.summary} words={words} />
          </p>
        ) : null}
      </div>
    </article>
  );
}

export function LogList({ items }: { items: LogItem[] }) {
  return (
    <div className="border-b border-line">
      {items.map((item) => (
        <LogEntry key={item.id} item={item} />
      ))}
    </div>
  );
}
