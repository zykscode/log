/** Shared option lists used by the CMS schema and the frontend. */

export const MOODS = [
  { value: 'radiant', label: 'Radiant', emoji: '🤩' },
  { value: 'happy', label: 'Happy', emoji: '😄' },
  { value: 'content', label: 'Content', emoji: '🙂' },
  { value: 'calm', label: 'Calm', emoji: '😌' },
  { value: 'meh', label: 'Meh', emoji: '😐' },
  { value: 'tired', label: 'Tired', emoji: '😴' },
  { value: 'anxious', label: 'Anxious', emoji: '😟' },
  { value: 'sad', label: 'Sad', emoji: '😢' },
  { value: 'angry', label: 'Angry', emoji: '😠' },
  { value: 'grateful', label: 'Grateful', emoji: '🥹' },
  { value: 'inspired', label: 'Inspired', emoji: '✨' },
  { value: 'loved', label: 'Loved', emoji: '🥰' },
] as const;

export const WEATHER = [
  { value: 'sunny', label: 'Sunny', emoji: '☀️' },
  { value: 'partly-cloudy', label: 'Partly cloudy', emoji: '⛅' },
  { value: 'cloudy', label: 'Cloudy', emoji: '☁️' },
  { value: 'rain', label: 'Rain', emoji: '🌧️' },
  { value: 'storm', label: 'Storm', emoji: '⛈️' },
  { value: 'snow', label: 'Snow', emoji: '❄️' },
  { value: 'fog', label: 'Fog', emoji: '🌫️' },
  { value: 'windy', label: 'Windy', emoji: '🌬️' },
  { value: 'hot', label: 'Hot', emoji: '🥵' },
  { value: 'cold', label: 'Cold', emoji: '🥶' },
] as const;

export const ENTRY_TYPES = [
  {
    value: 'journal',
    label: 'Journal',
    description: 'A public notebook — thoughts, notes, updates.',
  },
  {
    value: 'diary',
    label: 'Diary',
    description: 'Personal day-to-day entries. Private by default.',
  },
] as const;

export const DISCIPLINES = [
  { value: 'development', label: 'Development' },
  { value: 'design', label: 'Design' },
  { value: 'product', label: 'Product' },
  { value: 'writing', label: 'Writing' },
  { value: 'research', label: 'Research' },
  { value: 'branding', label: 'Branding' },
  { value: 'photography', label: 'Photography' },
  { value: 'video', label: 'Video' },
  { value: 'music', label: 'Music' },
  { value: 'open-source', label: 'Open source' },
  { value: 'other', label: 'Other' },
] as const;

export const PROJECT_STATUS = [
  { value: 'shipped', label: 'Shipped' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'paused', label: 'Paused' },
  { value: 'archived', label: 'Archived' },
  { value: 'concept', label: 'Concept' },
] as const;

export const SOCIAL_PLATFORMS = [
  { value: 'x', label: 'X / Twitter' },
  { value: 'github', label: 'GitHub' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'bluesky', label: 'Bluesky' },
  { value: 'mastodon', label: 'Mastodon' },
  { value: 'threads', label: 'Threads' },
  { value: 'dribbble', label: 'Dribbble' },
  { value: 'behance', label: 'Behance' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'spotify', label: 'Spotify' },
  { value: 'email', label: 'Email' },
  { value: 'rss', label: 'RSS' },
  { value: 'website', label: 'Website' },
] as const;

export const CALLOUT_TYPES = [
  { value: 'note', label: 'Note', emoji: '📝' },
  { value: 'tip', label: 'Tip', emoji: '💡' },
  { value: 'important', label: 'Important', emoji: '📌' },
  { value: 'warning', label: 'Warning', emoji: '⚠️' },
  { value: 'danger', label: 'Danger', emoji: '🛑' },
  { value: 'success', label: 'Success', emoji: '✅' },
  { value: 'quote', label: 'Aside', emoji: '💬' },
] as const;

/* ------------------------------------------------------------------ */
/* Learning                                                            */
/* ------------------------------------------------------------------ */

export const COURSE_KINDS = [
  { value: 'academic', label: 'Academic', emoji: '🎓' },
  { value: 'online', label: 'Online course', emoji: '💻' },
  { value: 'certification', label: 'Certification', emoji: '📜' },
  { value: 'workshop', label: 'Workshop / bootcamp', emoji: '🛠️' },
  { value: 'other', label: 'Other', emoji: '📘' },
] as const;

export const COURSE_STATUS = [
  { value: 'in-progress', label: 'In progress' },
  { value: 'planned', label: 'Planned' },
  { value: 'completed', label: 'Completed' },
  { value: 'paused', label: 'Paused' },
  { value: 'dropped', label: 'Dropped' },
] as const;

export const NOTE_TYPES = [
  { value: 'study', label: 'Study session', emoji: '📚' },
  { value: 'lecture', label: 'Lecture notes', emoji: '📝' },
  { value: 'til', label: 'Today I learned', emoji: '💡' },
  { value: 'summary', label: 'Summary / cheat sheet', emoji: '🗂️' },
  { value: 'assignment', label: 'Assignment / lab', emoji: '✏️' },
  { value: 'exam', label: 'Exam prep', emoji: '🎯' },
  { value: 'reflection', label: 'Reflection', emoji: '🪞' },
] as const;

export const BOOK_STATUS = [
  { value: 'reading', label: 'Reading' },
  { value: 'finished', label: 'Finished' },
  { value: 'want', label: 'Want to read' },
  { value: 'abandoned', label: 'Did not finish' },
] as const;

export const BOOK_FORMATS = [
  { value: 'print', label: 'Print' },
  { value: 'ebook', label: 'E-book' },
  { value: 'audiobook', label: 'Audiobook' },
] as const;

export const TRACK_STATUS = [
  { value: 'learning', label: 'Learning' },
  { value: 'exploring', label: 'Exploring' },
  { value: 'practising', label: 'Practising' },
  { value: 'comfortable', label: 'Comfortable' },
  { value: 'paused', label: 'Paused' },
] as const;

export const RESOURCE_KINDS = [
  { value: 'course', label: 'Course' },
  { value: 'book', label: 'Book' },
  { value: 'video', label: 'Video' },
  { value: 'article', label: 'Article' },
  { value: 'docs', label: 'Docs' },
  { value: 'podcast', label: 'Podcast' },
  { value: 'tool', label: 'Tool' },
  { value: 'other', label: 'Other' },
] as const;

/** Academic (school) vs personal / hobby learning — used to filter the reading log. */
export const LEARNING_AREAS = [
  { value: 'academic', label: 'Academic', emoji: '🎓' },
  { value: 'personal', label: 'Personal / hobby', emoji: '🌱' },
] as const;
export type LearningArea = (typeof LEARNING_AREAS)[number]['value'];

/** What a reading-log entry is. */
export const SOURCE_KINDS = [
  { value: 'article', label: 'Article', emoji: '📰' },
  { value: 'paper', label: 'Paper', emoji: '📄' },
  { value: 'chapter', label: 'Chapter', emoji: '📖' },
  { value: 'lecture', label: 'Lecture / slides', emoji: '🗒️' },
  { value: 'video', label: 'Video', emoji: '🎬' },
  { value: 'podcast', label: 'Podcast', emoji: '🎧' },
  { value: 'docs', label: 'Docs / tutorial', emoji: '🧭' },
  { value: 'post', label: 'Post / thread', emoji: '💬' },
  { value: 'other', label: 'Other', emoji: '🔖' },
] as const;

export type SourceKind = (typeof SOURCE_KINDS)[number]['value'];

export function sourceKindOf(value?: string | null) {
  return SOURCE_KINDS.find((k) => k.value === value);
}
export function areaOf(value?: string | null) {
  return LEARNING_AREAS.find((a) => a.value === value);
}

export function noteTypeOf(value?: string | null) {
  return NOTE_TYPES.find((t) => t.value === value);
}
export function courseKindOf(value?: string | null) {
  return COURSE_KINDS.find((k) => k.value === value);
}

export function moodOf(value?: string | null) {
  return MOODS.find((m) => m.value === value);
}
export function weatherOf(value?: string | null) {
  return WEATHER.find((w) => w.value === value);
}
export function labelOf<T extends { value: string; label: string }>(
  list: readonly T[],
  value?: string | null,
): string {
  return list.find((i) => i.value === value)?.label ?? value ?? '';
}
