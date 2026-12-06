import type { CollectionConfig } from 'payload';

import { BOOK_FORMATS, BOOK_STATUS } from '../../lib/constants';
import { previewPath } from '../../lib/urls';
import { authenticated, publishedOrAuthor } from '../access';
import { richEditor } from '../editor/full';
import {
  contentStatsFields,
  publishedAtField,
  slugField,
  tagsField,
  visibilityField,
} from '../fields';
import { seoTab } from '../fields/seo';
import {
  computeContentStats,
  revalidateAfterChange,
  revalidateAfterDelete,
} from '../hooks';

export const Books: CollectionConfig = {
  slug: 'books',
  labels: { singular: 'Book', plural: 'Books' },
  defaultSort: '-startedAt',
  admin: {
    group: 'Learn',
    useAsTitle: 'title',
    description:
      'Your bookshelf: what you are reading, finished, or want to read, with reviews and highlights.',
    defaultColumns: ['title', 'author', 'status', 'rating', 'finishedAt'],
    listSearchableFields: ['title', 'author', 'slug'],
    preview: (doc) => previewPath('books', doc as { slug?: string }),
    livePreview: {
      url: ({ data }) => previewPath('books', data as { slug?: string }),
    },
  },
  access: {
    read: publishedOrAuthor,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
    readVersions: authenticated,
  },
  versions: { drafts: { autosave: { interval: 2000 } }, maxPerDoc: 25 },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Book',
          fields: [
            {
              name: 'author',
              type: 'text',
              label: 'Author(s)',
              admin: { placeholder: 'Ursula K. Le Guin' },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'status',
                  type: 'select',
                  required: true,
                  defaultValue: 'reading',
                  options: BOOK_STATUS.map(({ value, label }) => ({
                    value,
                    label,
                  })),
                  admin: { width: '34%' },
                },
                {
                  name: 'rating',
                  type: 'select',
                  options: [1, 2, 3, 4, 5].map((n) => ({
                    value: String(n),
                    label: '★'.repeat(n),
                  })),
                  admin: { width: '33%' },
                },
                {
                  name: 'format',
                  type: 'select',
                  options: BOOK_FORMATS.map(({ value, label }) => ({
                    value,
                    label,
                  })),
                  admin: { width: '33%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'startedAt',
                  type: 'date',
                  label: 'Started',
                  index: true,
                  admin: {
                    width: '34%',
                    date: { pickerAppearance: 'dayOnly' },
                  },
                },
                {
                  name: 'finishedAt',
                  type: 'date',
                  label: 'Finished',
                  index: true,
                  admin: {
                    width: '33%',
                    date: { pickerAppearance: 'dayOnly' },
                  },
                },
                {
                  name: 'pages',
                  type: 'number',
                  min: 0,
                  admin: { width: '33%' },
                },
              ],
            },
            {
              name: 'summary',
              type: 'textarea',
              label: 'Your take',
              admin: { description: 'One or two lines, shown on the shelf.' },
            },
            { name: 'coverImage', type: 'upload', relationTo: 'media' },
            {
              name: 'link',
              type: 'text',
              admin: {
                placeholder: 'https://',
                description:
                  'Where to find it: publisher, library, Open Library…',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'course',
                  type: 'relationship',
                  relationTo: 'courses',
                  label: 'Read for a course',
                  index: true,
                  admin: { width: '50%' },
                },
                {
                  name: 'track',
                  type: 'relationship',
                  relationTo: 'tracks',
                  label: 'Learning track',
                  index: true,
                  admin: { width: '50%' },
                },
              ],
            },
          ],
        },
        {
          label: 'Review & highlights',
          fields: [
            {
              name: 'content',
              type: 'richText',
              editor: richEditor,
              admin: { description: 'Your review or reading notes.' },
            },
            {
              name: 'highlights',
              type: 'array',
              labels: { singular: 'Highlight', plural: 'Highlights' },
              admin: { description: 'Passages worth keeping.' },
              fields: [
                { name: 'quote', type: 'textarea', required: true },
                {
                  name: 'location',
                  type: 'text',
                  admin: { placeholder: 'p. 42 · Chapter 3' },
                },
              ],
            },
          ],
        },
        {
          label: 'Notes',
          fields: [
            {
              name: 'notes',
              type: 'join',
              collection: 'notes',
              on: 'book',
              label: 'Learning notes about this book',
              admin: {
                defaultColumns: ['title', 'type', 'publishedAt', '_status'],
              },
            },
          ],
        },
        seoTab,
      ],
    },
    slugField(),
    publishedAtField({ defaultNow: true }),
    visibilityField('public'),
    {
      name: 'favourite',
      type: 'checkbox',
      label: '♥ Favourite',
      admin: { position: 'sidebar' },
    },
    tagsField,
    ...contentStatsFields,
  ],
  hooks: {
    beforeChange: [computeContentStats],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
};
