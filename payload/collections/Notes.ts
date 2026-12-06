import type { CollectionConfig } from 'payload';

import { LEARNING_AREAS, NOTE_TYPES } from '../../lib/constants';
import { previewPath } from '../../lib/urls';
import { authenticated, publishedOrAuthor } from '../access';
import { richEditor } from '../editor/full';
import {
  contentStatsFields,
  linksField,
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
import { deriveArea } from '../hooks/learning';

export const Notes: CollectionConfig = {
  slug: 'notes',
  labels: { singular: 'Learning note', plural: 'Learning notes' },
  defaultSort: '-publishedAt',
  admin: {
    group: 'Learn',
    useAsTitle: 'title',
    description:
      'Your learning journal: lecture notes, study sessions, things you learned today. Link a note to a course, a book, a learning track or a project and it shows up there too.',
    defaultColumns: ['title', 'type', 'course', 'publishedAt', '_status'],
    listSearchableFields: ['title', 'slug', 'searchText'],
    preview: (doc) => previewPath('notes', doc as { slug?: string }),
    livePreview: {
      url: ({ data }) => previewPath('notes', data as { slug?: string }),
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
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: { placeholder: 'What did you learn?' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Note',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'type',
                  type: 'select',
                  required: true,
                  defaultValue: 'study',
                  options: NOTE_TYPES.map((t) => ({
                    value: t.value,
                    label: `${t.emoji} ${t.label}`,
                  })),
                  admin: { width: '34%' },
                },
                {
                  name: 'course',
                  type: 'relationship',
                  relationTo: 'courses',
                  index: true,
                  admin: { width: '33%' },
                },
                {
                  name: 'track',
                  type: 'relationship',
                  relationTo: 'tracks',
                  label: 'Learning track',
                  index: true,
                  admin: { width: '33%' },
                },
              ],
            },
            { name: 'content', type: 'richText', editor: richEditor },
            {
              name: 'takeaways',
              type: 'textarea',
              label: 'Key takeaways',
              admin: {
                rows: 4,
                placeholder: 'One takeaway per line',
                description:
                  'One per line. Shown as a summary box and searchable in the reading log.',
              },
            },
            {
              name: 'questions',
              type: 'array',
              label: 'Open questions',
              labels: { singular: 'Question', plural: 'Questions' },
              admin: {
                description:
                  'What you still don’t understand. Come back and tick them off.',
                initCollapsed: true,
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
                      name: 'answered',
                      type: 'checkbox',
                      admin: { width: '20%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Details',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'week',
                  type: 'text',
                  label: 'Week / lecture',
                  admin: { width: '50%', placeholder: 'Week 4 · Lecture 7' },
                },
                {
                  name: 'studyMinutes',
                  type: 'number',
                  label: 'Time spent (minutes)',
                  min: 0,
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'book',
                  type: 'relationship',
                  relationTo: 'books',
                  index: true,
                  admin: { width: '50%' },
                },
                {
                  name: 'project',
                  type: 'relationship',
                  relationTo: 'projects',
                  index: true,
                  admin: { width: '50%' },
                },
              ],
            },
            linksField('Slides, videos, articles or docs you used.'),
            { name: 'coverImage', type: 'upload', relationTo: 'media' },
          ],
        },
        seoTab,
      ],
    },
    slugField(),
    publishedAtField({ label: 'Date', defaultNow: true }),
    visibilityField('public'),
    {
      name: 'area',
      type: 'radio',
      required: true,
      defaultValue: 'academic',
      index: true,
      options: LEARNING_AREAS.map((a) => ({
        value: a.value,
        label: `${a.emoji} ${a.label}`,
      })),
      admin: {
        position: 'sidebar',
        description:
          'Set for you from the linked course (school → academic) or learning track (personal).',
      },
    },
    tagsField,
    ...contentStatsFields,
  ],
  hooks: {
    beforeChange: [deriveArea, computeContentStats],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
};
