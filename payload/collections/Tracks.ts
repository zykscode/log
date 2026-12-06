import type { CollectionConfig } from 'payload';

import { RESOURCE_KINDS, TRACK_STATUS } from '../../lib/constants';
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

/** “Things I'm learning”: a skill or subject learned on your own. */
export const Tracks: CollectionConfig = {
  slug: 'tracks',
  labels: { singular: 'Learning track', plural: 'Things I’m learning' },
  defaultSort: 'sortOrder',
  admin: {
    group: 'Learn',
    useAsTitle: 'title',
    description:
      'Skills and subjects you are learning: a language, an instrument, a framework. Each has goals and resources, and collects the notes, courses and books linked to it.',
    defaultColumns: ['title', 'status', 'startedAt', '_status'],
    listSearchableFields: ['title', 'summary', 'slug'],
    preview: (doc) => previewPath('tracks', doc as { slug?: string }),
    livePreview: {
      url: ({ data }) => previewPath('tracks', data as { slug?: string }),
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
          label: 'Track',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'emoji',
                  type: 'text',
                  admin: { width: '15%', placeholder: '🎹' },
                },
                {
                  name: 'status',
                  type: 'select',
                  required: true,
                  defaultValue: 'learning',
                  options: TRACK_STATUS.map(({ value, label }) => ({
                    value,
                    label,
                  })),
                  admin: { width: '45%' },
                },
                {
                  name: 'startedAt',
                  type: 'date',
                  label: 'Started',
                  admin: {
                    width: '40%',
                    date: { pickerAppearance: 'monthOnly' },
                  },
                },
              ],
            },
            {
              name: 'summary',
              type: 'textarea',
              admin: {
                description: 'Why you are learning this. Shown on cards.',
              },
            },
            {
              name: 'goals',
              type: 'array',
              labels: { singular: 'Goal', plural: 'Goals' },
              admin: {
                description:
                  'Milestones. Tick them off; progress is worked out from these.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'text',
                      type: 'text',
                      required: true,
                      admin: { width: '80%' },
                    },
                    {
                      name: 'done',
                      type: 'checkbox',
                      admin: { width: '20%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'resources',
              type: 'array',
              labels: { singular: 'Resource', plural: 'Resources' },
              admin: {
                description: 'What you are learning from.',
                initCollapsed: true,
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'label',
                      type: 'text',
                      required: true,
                      admin: { width: '40%' },
                    },
                    {
                      name: 'url',
                      type: 'text',
                      admin: { width: '35%', placeholder: 'https://' },
                    },
                    {
                      name: 'kind',
                      type: 'select',
                      options: RESOURCE_KINDS.map(({ value, label }) => ({
                        value,
                        label,
                      })),
                      admin: { width: '15%' },
                    },
                    {
                      name: 'done',
                      type: 'checkbox',
                      admin: { width: '10%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'content',
              type: 'richText',
              editor: richEditor,
              admin: {
                description: 'Roadmap, progress updates, anything else.',
              },
            },
          ],
        },
        {
          label: 'Linked',
          fields: [
            {
              name: 'notes',
              type: 'join',
              collection: 'notes',
              on: 'track',
              label: 'Learning notes',
              defaultSort: '-publishedAt',
              admin: {
                defaultColumns: ['title', 'type', 'publishedAt', '_status'],
              },
            },
            {
              name: 'courses',
              type: 'join',
              collection: 'courses',
              on: 'track',
              admin: { defaultColumns: ['title', 'kind', 'status'] },
            },
            {
              name: 'books',
              type: 'join',
              collection: 'books',
              on: 'track',
              admin: { defaultColumns: ['title', 'author', 'status'] },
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
      name: 'sortOrder',
      type: 'number',
      defaultValue: 100,
      admin: { position: 'sidebar', description: 'Lower numbers show first.' },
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
