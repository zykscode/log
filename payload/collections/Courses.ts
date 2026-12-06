import type { CollectionConfig } from 'payload';

import { COURSE_KINDS, COURSE_STATUS } from '../../lib/constants';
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

export const Courses: CollectionConfig = {
  slug: 'courses',
  labels: { singular: 'Course', plural: 'Courses' },
  defaultSort: '-startDate',
  admin: {
    group: 'Learn',
    useAsTitle: 'title',
    description:
      'School/university courses and online courses. Academic ones are grouped by academic year and term on /learning/academics. Write about each class in Learning notes.',
    defaultColumns: [
      'title',
      'code',
      'kind',
      'academicYear',
      'term',
      'status',
      '_status',
    ],
    listSearchableFields: ['title', 'code', 'institution', 'slug'],
    preview: (doc) => previewPath('courses', doc as { slug?: string }),
    livePreview: {
      url: ({ data }) => previewPath('courses', data as { slug?: string }),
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
          label: 'Course',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'code',
                  type: 'text',
                  label: 'Course code',
                  admin: { width: '25%', placeholder: 'CSC 201' },
                },
                {
                  name: 'kind',
                  type: 'select',
                  required: true,
                  defaultValue: 'academic',
                  options: COURSE_KINDS.map((k) => ({
                    value: k.value,
                    label: `${k.emoji} ${k.label}`,
                  })),
                  admin: { width: '40%' },
                },
                {
                  name: 'status',
                  type: 'select',
                  required: true,
                  defaultValue: 'in-progress',
                  options: COURSE_STATUS.map(({ value, label }) => ({
                    value,
                    label,
                  })),
                  admin: { width: '35%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'institution',
                  type: 'text',
                  label: 'School / provider',
                  admin: {
                    width: '50%',
                    placeholder: 'University of Lagos · Coursera · …',
                  },
                },
                {
                  name: 'instructor',
                  type: 'text',
                  label: 'Lecturer / instructor',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'academicYear',
                  type: 'text',
                  index: true,
                  admin: {
                    width: '35%',
                    placeholder: '2026/2027',
                    description: 'Academics groups courses by this.',
                  },
                },
                {
                  name: 'term',
                  type: 'text',
                  label: 'Term / semester',
                  admin: { width: '40%', placeholder: 'First semester' },
                },
                {
                  name: 'credits',
                  type: 'number',
                  label: 'Credits / units',
                  min: 0,
                  admin: { width: '25%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'startDate',
                  type: 'date',
                  index: true,
                  admin: {
                    width: '50%',
                    date: { pickerAppearance: 'dayOnly' },
                  },
                },
                {
                  name: 'endDate',
                  type: 'date',
                  admin: {
                    width: '50%',
                    date: { pickerAppearance: 'dayOnly' },
                  },
                },
              ],
            },
            {
              name: 'summary',
              type: 'textarea',
              admin: {
                description: 'What the course is about, in a sentence or two.',
              },
            },
            { name: 'coverImage', type: 'upload', relationTo: 'media' },
            {
              name: 'modules',
              type: 'array',
              label: 'Syllabus',
              labels: { singular: 'Topic', plural: 'Topics' },
              admin: {
                description:
                  'Topics, weeks or modules. Tick them off as you cover them; progress is worked out from these.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'title',
                      type: 'text',
                      required: true,
                      admin: { width: '60%' },
                    },
                    {
                      name: 'week',
                      type: 'text',
                      label: 'When',
                      admin: { width: '25%', placeholder: 'Week 3' },
                    },
                    {
                      name: 'done',
                      type: 'checkbox',
                      label: 'Covered',
                      admin: { width: '15%' },
                    },
                  ],
                },
              ],
            },
            linksField(
              'Course page, slides, recordings, certificate, anything useful.',
            ),
          ],
        },
        {
          label: 'Reflection & grade',
          fields: [
            {
              name: 'content',
              type: 'richText',
              editor: richEditor,
              admin: {
                description:
                  'Your overview of the course: what it covered, what clicked, what you would tell someone taking it next.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'grade',
                  type: 'text',
                  admin: {
                    width: '50%',
                    placeholder: 'A · 4.5 · 87% · Pass',
                  },
                  access: {
                    // Grades stay private unless you choose to show them.
                    read: ({ req, doc }) =>
                      Boolean(req.user) || Boolean(doc?.showGrade),
                  },
                },
                {
                  name: 'showGrade',
                  type: 'checkbox',
                  label: 'Show grade publicly',
                  admin: { width: '50%', style: { alignSelf: 'center' } },
                },
              ],
            },
          ],
        },
        {
          label: 'Notes & books',
          fields: [
            {
              name: 'notes',
              type: 'join',
              collection: 'notes',
              on: 'course',
              label: 'Learning notes for this course',
              defaultSort: '-publishedAt',
              defaultLimit: 20,
              admin: {
                defaultColumns: ['title', 'type', 'publishedAt', '_status'],
              },
            },
            {
              name: 'books',
              type: 'join',
              collection: 'books',
              on: 'course',
              label: 'Textbooks & reading',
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
      name: 'track',
      type: 'relationship',
      relationTo: 'tracks',
      label: 'Part of (learning track)',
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
