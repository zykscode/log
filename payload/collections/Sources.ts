import type { CollectionConfig } from 'payload';

import { LEARNING_AREAS, SOURCE_KINDS } from '../../lib/constants';
import { authenticated, visibleOrAuthor } from '../access';
import { tagsField, visibilityField } from '../fields';
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks';
import { deriveArea, sourceSearchText } from '../hooks/learning';

/**
 * The reading log: one quick entry per thing you read, watched or listened
 * to, with your takeaways. No drafts — Save and it's in the log.
 */
export const Sources: CollectionConfig = {
  slug: 'sources',
  labels: { singular: 'Source', plural: 'Reading log' },
  defaultSort: '-publishedAt',
  admin: {
    group: 'Learn',
    useAsTitle: 'title',
    description:
      'Log what you read, watched or listened to, with your takeaways (one per line). Everything here is searchable at /learning/log, by day or by week. Faster: /learning/log/new (also in your phone’s Share menu once the site is installed).',
    defaultColumns: ['title', 'area', 'kind', 'publishedAt', 'visibility'],
    listSearchableFields: ['title', 'author', 'url', 'takeaways'],
    pagination: { defaultLimit: 50 },
  },
  access: {
    read: visibleOrAuthor,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: { placeholder: 'What did you read, watch or listen to?' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'url',
          type: 'text',
          label: 'Link',
          admin: { width: '65%', placeholder: 'https:// (optional)' },
        },
        {
          name: 'kind',
          type: 'select',
          label: 'Type',
          required: true,
          defaultValue: 'article',
          options: SOURCE_KINDS.map((k) => ({
            value: k.value,
            label: `${k.emoji} ${k.label}`,
          })),
          admin: { width: '35%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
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
            layout: 'horizontal',
            width: '65%',
            description:
              'Set for you when you link a school course (academic) or a learning track (personal).',
          },
        },
        {
          name: 'publishedAt',
          type: 'date',
          label: 'Date',
          required: true,
          index: true,
          defaultValue: () => new Date().toISOString(),
          admin: { width: '35%', date: { pickerAppearance: 'dayOnly' } },
        },
      ],
    },
    {
      name: 'takeaways',
      type: 'textarea',
      admin: {
        rows: 6,
        placeholder:
          'One takeaway per line, e.g.\nHash lookups are O(1) on average\nResize when the table is 75% full',
        description: 'One per line. Each line becomes a bullet you can search.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'course',
          type: 'relationship',
          relationTo: 'courses',
          index: true,
          admin: { width: '34%' },
        },
        {
          name: 'track',
          type: 'relationship',
          relationTo: 'tracks',
          label: 'Learning track',
          index: true,
          admin: { width: '33%' },
        },
        {
          name: 'book',
          type: 'relationship',
          relationTo: 'books',
          label: 'From a book',
          admin: { width: '33%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'author',
          type: 'text',
          label: 'Author / publisher',
          admin: { width: '65%', placeholder: 'Jane Doe · The Atlantic' },
        },
        {
          name: 'minutes',
          type: 'number',
          label: 'Time spent (min)',
          min: 0,
          admin: { width: '35%' },
        },
      ],
    },
    visibilityField('public'),
    tagsField,
    { name: 'searchText', type: 'textarea', admin: { hidden: true } },
  ],
  hooks: {
    beforeChange: [deriveArea, sourceSearchText],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
};
