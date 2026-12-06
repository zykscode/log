import { sqliteAdapter } from '@payloadcms/db-sqlite';
import { redirectsPlugin } from '@payloadcms/plugin-redirects';
import { seoPlugin } from '@payloadcms/plugin-seo';
import { s3Storage } from '@payloadcms/storage-s3';
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob';
import path from 'path';
import { buildConfig, type CollectionSlug, type Plugin } from 'payload';
import { getSafeFileName } from 'payload/internal';
import { getSanitizedUploadFilename } from 'payload/shared';
import sharp from 'sharp';
import { fileURLToPath } from 'url';

import { docPath } from './lib/urls';
import { Books } from './payload/collections/Books';
import { Courses } from './payload/collections/Courses';
import { Journal } from './payload/collections/Journal';
import { Media } from './payload/collections/Media';
import { Messages } from './payload/collections/Messages';
import { Notes } from './payload/collections/Notes';
import { Pages } from './payload/collections/Pages';
import { Posts } from './payload/collections/Posts';
import { Projects } from './payload/collections/Projects';
import { Sources } from './payload/collections/Sources';
import { Categories, Series, Tags } from './payload/collections/Taxonomies';
import { Tracks } from './payload/collections/Tracks';
import { Users } from './payload/collections/Users';
import { richEditor } from './payload/editor/full';
import { writingCheckEndpoint } from './payload/endpoints/writingCheck';
import { Settings } from './payload/globals/Settings';
import { revalidateAfterChange, revalidateAfterDelete } from './payload/hooks';

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Turso: our own names, or the ones Vercel's Turso integration sets automatically.
const databaseUrl = process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL;
const databaseAuthToken =
  process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN;
if (!databaseUrl && process.env.VERCEL) {
  throw new Error(
    'No database configured. Set DATABASE_URL + DATABASE_AUTH_TOKEN (or connect Turso in Vercel → Storage). ' +
      'The local SQLite file cannot be used on Vercel.',
  );
}

/**
 * Browser (client) uploads: choose a filename no other media item uses *before*
 * the file goes to Blob. Otherwise Payload renames a duplicate (photo.jpg →
 * photo-1.jpg) only after the browser has already stored photo.jpg, and the
 * new record points at a file that does not exist. (Payload ≤ 3.94.1.)
 */
const uniqueClientUploadNames: Plugin = (config) => ({
  ...config,
  endpoints: (config.endpoints ?? []).map((endpoint) => {
    if (!endpoint.path.startsWith('/vercel-blob-client-upload-route')) {
      return endpoint;
    }
    const handler = endpoint.handler;
    return {
      ...endpoint,
      handler: async (req) => {
        if (
          !req.user ||
          !req.json ||
          req.searchParams.get('issue-client-upload') !== '1'
        ) {
          return handler(req);
        }
        const body = (await req.json()) as {
          collectionSlug?: CollectionSlug;
          filename?: unknown;
        } | null;
        const slug = body?.collectionSlug;
        if (
          body &&
          typeof body.filename === 'string' &&
          typeof slug === 'string' &&
          req.payload.collections[slug]?.config.upload
        ) {
          body.filename = await getSafeFileName({
            collectionSlug: slug,
            desiredFilename: getSanitizedUploadFilename(body.filename),
            req,
          });
        }
        req.json = async () => body;
        return handler(req);
      },
    };
  }),
});

/** Uploads: local disk by default; Vercel Blob or any S3-compatible bucket (R2, B2, AWS) when configured. */
function storagePlugins(): Plugin[] {
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  // Always registered with `alwaysInsertFields`, so the media table has the
  // same columns (`prefix`, `_objectKey`) in every environment — with or
  // without a storage token — and migrations made locally match production.
  const blob = vercelBlobStorage({
    enabled: Boolean(blobToken),
    alwaysInsertFields: true,
    // Media is public, so file URLs point straight at the Blob CDN instead of
    // being proxied through a serverless function on every view.
    collections: { media: { disablePayloadAccessControl: true } },
    // The admin uploads files from the browser straight to Blob, which avoids
    // Vercel's 4.5 MB request-body limit. Needs a read-write token (not OIDC).
    clientUploads: true,
    token: blobToken,
  });
  if (blobToken) return [blob, uniqueClientUploadNames];
  if (process.env.S3_BUCKET) {
    const publicUrl = process.env.S3_PUBLIC_URL?.replace(/\/$/, '');
    return [
      blob,
      s3Storage({
        bucket: process.env.S3_BUCKET,
        collections: {
          media: publicUrl
            ? {
                prefix: 'media',
                disablePayloadAccessControl: true,
                generateFileURL: ({ filename, prefix }) =>
                  `${publicUrl}/${prefix ? `${prefix}/` : ''}${filename}`,
              }
            : { prefix: 'media' },
        },
        config: {
          endpoint: process.env.S3_ENDPOINT || undefined,
          region: process.env.S3_REGION || 'auto',
          forcePathStyle: Boolean(process.env.S3_ENDPOINT),
          credentials: {
            accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
            secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
          },
        },
      }),
    ];
  }
  return [blob];
}

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || '',
  secret: process.env.PAYLOAD_SECRET || '',
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ' · Zykson CMS',
      icons: [
        {
          rel: 'icon',
          type: 'image/png',
          url: '/static/favicons/favicon-32x32.png',
        },
      ],
    },
    components: {
      graphics: {
        Logo: '@/payload/admin/Logo#Logo',
        Icon: '@/payload/admin/Logo#Icon',
      },
      beforeDashboard: ['@/payload/admin/Dashboard#Dashboard'],
      afterNavLinks: ['@/payload/admin/NavLinks#NavLinks'],
    },
    livePreview: {
      breakpoints: [
        { label: 'Phone', name: 'phone', width: 390, height: 844 },
        { label: 'Tablet', name: 'tablet', width: 820, height: 1180 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  editor: richEditor,
  collections: [
    Posts,
    Journal,
    Projects,
    Sources,
    Notes,
    Courses,
    Books,
    Tracks,
    Pages,
    Categories,
    Tags,
    Series,
    Media,
    Messages,
    Users,
  ],
  globals: [Settings],
  endpoints: [writingCheckEndpoint],
  db: sqliteAdapter({
    client: {
      url: databaseUrl || `file:${path.resolve(dirname, 'data/zykson.db')}`,
      authToken: databaseAuthToken,
    },
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  sharp,
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  plugins: [
    seoPlugin({
      generateTitle: ({ doc }) => {
        const title = (doc as { title?: string })?.title;
        return title ? `${title} · Zykson` : 'Zykson';
      },
      generateDescription: ({ doc }) => {
        const d = doc as {
          excerpt?: string;
          summary?: string;
          subtitle?: string;
          searchText?: string;
        };
        return (d.excerpt || d.summary || d.subtitle || d.searchText || '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 160);
      },
      generateURL: ({ doc, collectionSlug }) =>
        `${process.env.NEXT_PUBLIC_SERVER_URL || ''}${docPath(collectionSlug ?? '', doc as { slug?: string; type?: string })}`,
    }),
    redirectsPlugin({
      collections: ['posts', 'journal', 'projects', 'pages'],
      overrides: {
        admin: { group: 'Settings' },
        hooks: {
          afterChange: [revalidateAfterChange],
          afterDelete: [revalidateAfterDelete],
        },
      },
    }),
    ...storagePlugins(),
  ],
});
