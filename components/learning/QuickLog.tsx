'use client';

import Link from 'next/link';
import { useActionState, useRef, useState } from 'react';

import type { SaveState } from '@/app/(frontend)/learning/log/new/actions';
import {
  areaOf,
  LEARNING_AREAS,
  type LearningArea,
  SOURCE_KINDS,
  type SourceKind,
  sourceKindOf,
} from '@/lib/constants';
import { guessKind, normaliseUrl } from '@/lib/links';
import { cn } from '@/lib/utils';

import { shortDay } from './LogEntry';

export type CourseOption = {
  id: number;
  label: string;
  title: string;
  kind: string | null;
  active: boolean;
};
export type TrackOption = { id: number; label: string; active: boolean };
export type BookOption = { id: number; label: string };

type Seen = { title: string; day: string } | null;

type Initial = {
  url: string;
  title: string;
  author: string;
  kind: SourceKind;
  takeaways: string;
};

type Props = {
  save: (prev: SaveState, fd: FormData) => Promise<SaveState>;
  initial: Initial;
  existing: Seen;
  today: string;
  courses: CourseOption[];
  tracks: TrackOption[];
  books: BookOption[];
};

const BLANK: Initial = {
  url: '',
  title: '',
  author: '',
  kind: 'article',
  takeaways: '',
};

const field =
  'w-full rounded-xl border border-line bg-canvas/60 px-4 py-3 outline-none transition-colors placeholder:text-faint focus:border-fg';
const label = 'mb-1.5 block text-sm text-muted';

/** Log what you read in a few seconds: link → title → takeaways → save. */
export function QuickLog(props: Props) {
  const [round, setRound] = useState(0);
  const another = () => {
    // Drop the shared ?url=&title= so a reload starts empty too.
    window.history.replaceState(null, '', window.location.pathname);
    setRound((r) => r + 1);
  };
  return (
    <>
      <QuickForm
        key={round}
        {...props}
        initial={round ? BLANK : props.initial}
        existing={round ? null : props.existing}
        onAnother={another}
      />
      <AddFromAnywhere />
    </>
  );
}

function QuickForm({
  save,
  initial,
  existing,
  today,
  courses,
  tracks,
  books,
  onAnother,
}: Props & { onAnother: () => void }) {
  const [state, action, pending] = useActionState(save, { status: 'idle' });
  const [url, setUrl] = useState(initial.url);
  const [title, setTitle] = useState(initial.title);
  const [author, setAuthor] = useState(initial.author);
  const [kind, setKind] = useState<SourceKind>(initial.kind);
  const [area, setArea] = useState<LearningArea>('academic');
  const [course, setCourse] = useState<number | null>(null);
  const [track, setTrack] = useState<number | null>(null);
  const [date, setDate] = useState(today);
  // Fields the author typed into are never overwritten by a link lookup.
  const [touched, setTouched] = useState({
    title: false,
    author: false,
    kind: false,
  });
  const [lookup, setLookup] = useState<{
    busy: boolean;
    seen: Seen;
    failed?: boolean;
  }>({ busy: false, seen: existing });
  const looked = useRef(normaliseUrl(initial.url));
  const pendingLookup = useRef<AbortController | null>(null);
  const form = useRef<HTMLFormElement>(null);

  async function inspect(raw: string) {
    const link = normaliseUrl(raw);
    if (!link || link === looked.current) return;
    looked.current = link;
    setUrl(link);
    if (!touched.kind) setKind(guessKind(link));
    pendingLookup.current?.abort();
    const ctrl = new AbortController();
    pendingLookup.current = ctrl;
    setLookup({ busy: true, seen: null });
    try {
      const res = await fetch(`/next/link?url=${encodeURIComponent(link)}`, {
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error(String(res.status));
      const info = (await res.json()) as {
        title?: string;
        author?: string;
        kind?: SourceKind;
        existing?: Seen;
      };
      if (info.title && !touched.title) setTitle(info.title);
      if (info.author && !touched.author) setAuthor(info.author);
      if (info.kind && !touched.kind) setKind(info.kind);
      setLookup({ busy: false, seen: info.existing ?? null });
    } catch {
      if (!ctrl.signal.aborted)
        setLookup({ busy: false, seen: null, failed: true });
    }
  }

  const chosenCourse = courses.find((c) => c.id === course);
  const chosenTrack = tracks.find((t) => t.id === track);
  // Same rule as the server hook: a school course → academic, anything else
  // linked → personal; otherwise your choice.
  const lockedArea: LearningArea | null = chosenCourse
    ? chosenCourse.kind === 'academic'
      ? 'academic'
      : 'personal'
    : chosenTrack
      ? 'personal'
      : null;
  const shownArea = lockedArea ?? area;

  const pickCourse = (id: number) => setCourse((c) => (c === id ? null : id));
  const pickTrack = (id: number) => setTrack((t) => (t === id ? null : id));

  const chips = [
    ...courses
      .filter((c) => c.active)
      .map((c) => ({
        key: `c${c.id}`,
        text: c.label,
        hint: c.title,
        on: course === c.id,
        pick: () => pickCourse(c.id),
      })),
    ...tracks
      .filter((t) => t.active)
      .map((t) => ({
        key: `t${t.id}`,
        text: t.label,
        hint: t.label,
        on: track === t.id,
        pick: () => pickTrack(t.id),
      })),
  ];

  if (state.status === 'saved') {
    const savedArea = areaOf(state.area);
    return (
      <div className="rounded-3xl border border-line bg-canvas/60 px-6 py-12 text-center">
        <p className="text-5xl text-accent" aria-hidden>
          ✓
        </p>
        <h1 className="mt-4 text-2xl font-medium tracking-[-0.02em] md:text-3xl">
          Saved to your reading log
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-muted">
          “{state.title}” · {savedArea?.emoji} {savedArea?.label} ·{' '}
          {state.day === today ? 'today' : shortDay(state.day)}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onAnother}
            // eslint-disable-next-line jsx-a11y/no-autofocus -- single-purpose capture form: start where you type
            autoFocus
            className="rounded-full bg-fg px-6 py-3 font-medium text-canvas transition-colors hover:bg-accent hover:text-accent-fg"
          >
            Log another
          </button>
          <Link
            href={`/learning/log?q=${encodeURIComponent(state.title)}`}
            className="rounded-full border border-line px-6 py-3 transition-colors hover:border-fg"
          >
            See it in the log →
          </Link>
        </div>
      </div>
    );
  }

  const summary = [
    `${sourceKindOf(kind)?.emoji} ${sourceKindOf(kind)?.label}`,
    date === today ? 'Today' : shortDay(date),
    author,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <form ref={form} action={action} className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2 text-accent">Reading log</p>
          <h1 className="text-3xl font-medium tracking-[-0.03em] md:text-4xl">
            Log what you read
          </h1>
        </div>
        <Link href="/learning/log" className="text-sm text-muted hover:text-fg">
          Open the log →
        </Link>
      </header>

      <div>
        <label htmlFor="ql-url" className={label}>
          Link <span className="text-faint">(paste it; the rest fills in)</span>
        </label>
        <input
          id="ql-url"
          name="url"
          type="url"
          inputMode="url"
          autoComplete="off"
          // eslint-disable-next-line jsx-a11y/no-autofocus -- single-purpose capture form: start where you type
          autoFocus={!initial.url}
          value={url}
          placeholder="https://"
          onChange={(e) => setUrl(e.target.value)}
          onPaste={(e) => {
            const text = e.clipboardData.getData('text');
            const el = e.currentTarget;
            const replacesAll =
              !el.value ||
              (el.selectionStart === 0 && el.selectionEnd === el.value.length);
            if (replacesAll && normaliseUrl(text)) {
              e.preventDefault();
              void inspect(text);
            }
          }}
          onBlur={(e) => void inspect(e.target.value)}
          className={field}
        />
        <p className="mt-1.5 min-h-5 text-xs text-muted" aria-live="polite">
          {lookup.busy
            ? 'Looking it up…'
            : lookup.seen
              ? `Already in your log: “${lookup.seen.title}”, ${shortDay(lookup.seen.day)}. You can still add it again.`
              : lookup.failed
                ? 'Couldn’t read that page. Type the title yourself.'
                : null}
        </p>
      </div>

      <div>
        <label htmlFor="ql-title" className={label}>
          Title
        </label>
        <input
          id="ql-title"
          name="title"
          required
          maxLength={300}
          value={title}
          placeholder="What did you read, watch or listen to?"
          onChange={(e) => {
            setTitle(e.target.value);
            setTouched((t) => ({ ...t, title: true }));
          }}
          className={cn(field, 'text-lg')}
        />
      </div>

      <div>
        <label htmlFor="ql-takeaways" className={label}>
          Takeaways <span className="text-faint">(one per line)</span>
        </label>
        <textarea
          id="ql-takeaways"
          name="takeaways"
          rows={5}
          // eslint-disable-next-line jsx-a11y/no-autofocus -- single-purpose capture form: start where you type
          autoFocus={Boolean(initial.url && initial.title)}
          defaultValue={initial.takeaways}
          onKeyDown={(e) => {
            // Enter adds a line here; ⌘/Ctrl + Enter saves.
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              form.current?.requestSubmit();
            }
          }}
          placeholder={'What stuck with you?\nOne idea per line'}
          className={cn(field, 'leading-relaxed')}
        />
      </div>

      <fieldset>
        <legend className={label}>
          Area
          {lockedArea && (
            <span className="text-faint">
              {' '}
              (set by {chosenCourse?.label ?? chosenTrack?.label})
            </span>
          )}
        </legend>
        <div className="flex flex-wrap gap-2">
          {LEARNING_AREAS.map((a) => (
            <button
              key={a.value}
              type="button"
              aria-pressed={shownArea === a.value}
              disabled={Boolean(lockedArea)}
              onClick={() => setArea(a.value)}
              className={cn(
                'rounded-full border px-4 py-2 text-sm transition-colors disabled:cursor-default',
                shownArea === a.value
                  ? 'border-fg bg-fg text-canvas'
                  : 'border-line text-muted enabled:hover:border-fg enabled:hover:text-fg',
                lockedArea && shownArea !== a.value && 'opacity-40',
              )}
            >
              {a.emoji} {a.label}
            </button>
          ))}
        </div>
        <input type="hidden" name="area" value={shownArea} />
      </fieldset>

      {chips.length > 0 && (
        <fieldset>
          <legend className={label}>
            For <span className="text-faint">(optional)</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {chips.map((c) => (
              <button
                key={c.key}
                type="button"
                title={c.hint}
                aria-pressed={c.on}
                onClick={c.pick}
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-sm transition-colors',
                  c.on
                    ? 'border-accent bg-accent text-accent-fg'
                    : 'border-line text-muted hover:border-fg hover:text-fg',
                )}
              >
                {c.text}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <details className="group rounded-2xl border border-line">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 text-sm [&::-webkit-details-marker]:hidden">
          <span className="text-muted">
            More <span className="text-faint">· {summary}</span>
          </span>
          <span className="text-faint transition-transform group-open:rotate-90">
            ›
          </span>
        </summary>
        <div className="grid gap-4 border-t border-line p-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ql-kind" className={label}>
              Type
            </label>
            <select
              id="ql-kind"
              name="kind"
              value={kind}
              onChange={(e) => {
                setKind(e.target.value as SourceKind);
                setTouched((t) => ({ ...t, kind: true }));
              }}
              className={field}
            >
              {SOURCE_KINDS.map((k) => (
                <option key={k.value} value={k.value}>
                  {k.emoji} {k.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ql-date" className={label}>
              Date
            </label>
            <input
              id="ql-date"
              name="date"
              type="date"
              max={today}
              value={date}
              onChange={(e) => setDate(e.target.value || today)}
              className={field}
            />
          </div>
          <div>
            <label htmlFor="ql-author" className={label}>
              Author / publisher
            </label>
            <input
              id="ql-author"
              name="author"
              maxLength={200}
              value={author}
              onChange={(e) => {
                setAuthor(e.target.value);
                setTouched((t) => ({ ...t, author: true }));
              }}
              className={field}
            />
          </div>
          <div>
            <label htmlFor="ql-minutes" className={label}>
              Time spent (minutes)
            </label>
            <input
              id="ql-minutes"
              name="minutes"
              type="number"
              min={0}
              inputMode="numeric"
              className={field}
            />
          </div>
          <div>
            <label htmlFor="ql-course" className={label}>
              Course
            </label>
            <select
              id="ql-course"
              value={course ?? ''}
              onChange={(e) =>
                setCourse(e.target.value ? Number(e.target.value) : null)
              }
              className={field}
            >
              <option value="">None</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label === c.title ? c.title : `${c.label} · ${c.title}`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ql-track" className={label}>
              Learning track
            </label>
            <select
              id="ql-track"
              value={track ?? ''}
              onChange={(e) =>
                setTrack(e.target.value ? Number(e.target.value) : null)
              }
              className={field}
            >
              <option value="">None</option>
              {tracks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ql-book" className={label}>
              From a book
            </label>
            <select id="ql-book" name="book" defaultValue="" className={field}>
              <option value="">None</option>
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-3 self-end py-3 text-sm">
            <input
              type="checkbox"
              name="private"
              className="size-4 accent-current"
            />
            🔒 Private (only you see it)
          </label>
        </div>
      </details>

      <input type="hidden" name="course" value={course ?? ''} />
      <input type="hidden" name="track" value={track ?? ''} />

      {state.status === 'error' && (
        <p role="alert" className="text-sm text-accent">
          {state.message}
        </p>
      )}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-fg px-7 py-3.5 font-medium text-canvas transition-colors hover:bg-accent hover:text-accent-fg disabled:opacity-60"
        >
          {pending ? 'Saving…' : 'Save to log'}
        </button>
        <span className="hidden text-xs text-faint sm:inline">
          or ⌘/Ctrl + Enter
        </span>
      </div>
    </form>
  );
}

/** The bookmarklet and the phone share sheet, explained once. */
function AddFromAnywhere() {
  // React refuses javascript: links in props, so the bookmarklet's address
  // is set on the element directly (it only points back at this site).
  const setBookmarklet = (el: HTMLAnchorElement | null) => {
    if (!el) return;
    const page = `${window.location.origin}/learning/log/new`;
    el.setAttribute(
      'href',
      `javascript:(()=>{const s=String(getSelection()||'').trim().slice(0,2000);window.open('${page}?url='+encodeURIComponent(location.href)+'&title='+encodeURIComponent(document.title)+(s?'&sel='+encodeURIComponent(s):''),'_blank')})()`,
    );
  };
  return (
    <section className="mt-16 grid gap-6 border-t border-line pt-10 text-sm text-muted md:grid-cols-2">
      <div>
        <h2 className="mb-2 text-base font-medium text-fg">On a computer</h2>
        <p>
          Drag this to your bookmarks bar:{' '}
          <a
            ref={setBookmarklet}
            href="#bookmarklet"
            onClick={(e) => e.preventDefault()}
            className="ml-1 inline-flex cursor-grab rounded-full border border-fg px-3 py-1 font-medium text-fg"
          >
            📚 Log it
          </a>
        </p>
        <p className="mt-2">
          Click it on any page to open this form with the link and title filled
          in. Highlight a sentence first and it becomes a takeaway.
        </p>
      </div>
      <div>
        <h2 className="mb-2 text-base font-medium text-fg">On your phone</h2>
        <p>
          Install the site (browser menu → <em>Install app</em> or{' '}
          <em>Add to Home screen</em>). Then use <em>Share</em> in YouTube, your
          browser or any app and pick this site to log it. Long-press the app
          icon for a <em>Log what you read</em> shortcut.
        </p>
        <p className="mt-2 text-faint">
          iPhone doesn’t offer installed sites in the share menu. Save the
          bookmarklet in Safari instead.
        </p>
      </div>
    </section>
  );
}
