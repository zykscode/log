import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`sources\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text NOT NULL,
  	\`url\` text,
  	\`kind\` text DEFAULT 'article' NOT NULL,
  	\`area\` text DEFAULT 'academic' NOT NULL,
  	\`published_at\` text NOT NULL,
  	\`takeaways\` text,
  	\`course_id\` integer,
  	\`track_id\` integer,
  	\`book_id\` integer,
  	\`author\` text,
  	\`minutes\` numeric,
  	\`visibility\` text DEFAULT 'public' NOT NULL,
  	\`search_text\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`course_id\`) REFERENCES \`courses\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`track_id\`) REFERENCES \`tracks\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`book_id\`) REFERENCES \`books\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`sources_area_idx\` ON \`sources\` (\`area\`);`)
  await db.run(sql`CREATE INDEX \`sources_published_at_idx\` ON \`sources\` (\`published_at\`);`)
  await db.run(sql`CREATE INDEX \`sources_course_idx\` ON \`sources\` (\`course_id\`);`)
  await db.run(sql`CREATE INDEX \`sources_track_idx\` ON \`sources\` (\`track_id\`);`)
  await db.run(sql`CREATE INDEX \`sources_book_idx\` ON \`sources\` (\`book_id\`);`)
  await db.run(sql`CREATE INDEX \`sources_visibility_idx\` ON \`sources\` (\`visibility\`);`)
  await db.run(sql`CREATE INDEX \`sources_updated_at_idx\` ON \`sources\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`sources_created_at_idx\` ON \`sources\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`sources_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`tags_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`sources\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`tags_id\`) REFERENCES \`tags\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`sources_rels_order_idx\` ON \`sources_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`sources_rels_parent_idx\` ON \`sources_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`sources_rels_path_idx\` ON \`sources_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`sources_rels_tags_id_idx\` ON \`sources_rels\` (\`tags_id\`);`)
  // Takeaways move from a list of rows to one per line in a text field: copy
  // any that exist before the old tables go.
  await db.run(sql`ALTER TABLE \`notes\` ADD \`takeaways\` text;`)
  await db.run(sql`ALTER TABLE \`_notes_v\` ADD \`version_takeaways\` text;`)
  await db.run(sql`UPDATE \`notes\` SET \`takeaways\` = (SELECT group_concat(\`text\`, char(10)) FROM (SELECT \`text\` FROM \`notes_takeaways\` WHERE \`_parent_id\` = \`notes\`.\`id\` AND \`text\` IS NOT NULL ORDER BY \`_order\`));`)
  await db.run(sql`UPDATE \`_notes_v\` SET \`version_takeaways\` = (SELECT group_concat(\`text\`, char(10)) FROM (SELECT \`text\` FROM \`_notes_v_version_takeaways\` WHERE \`_parent_id\` = \`_notes_v\`.\`id\` AND \`text\` IS NOT NULL ORDER BY \`_order\`));`)
  await db.run(sql`DROP TABLE \`notes_takeaways\`;`)
  await db.run(sql`DROP TABLE \`_notes_v_version_takeaways\`;`)
  await db.run(sql`ALTER TABLE \`notes\` ADD \`area\` text DEFAULT 'academic';`)
  await db.run(sql`CREATE INDEX \`notes_area_idx\` ON \`notes\` (\`area\`);`)
  await db.run(sql`ALTER TABLE \`_notes_v\` ADD \`version_area\` text DEFAULT 'academic';`)
  await db.run(sql`CREATE INDEX \`_notes_v_version_version_area_idx\` ON \`_notes_v\` (\`version_area\`);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`sources_id\` integer REFERENCES sources(id);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_sources_id_idx\` ON \`payload_locked_documents_rels\` (\`sources_id\`);`)

  // Sites set up before the learning section have a saved menu without it:
  // add “Learning” after “Work” (or at the end), shown in the top bar.
  const settings = await payload.findGlobal({ slug: 'settings', depth: 0, req })
  const navItems = settings.navItems ?? []
  if (navItems.length && !navItems.some((n) => n.url === '/learning')) {
    const at = navItems.findIndex((n) => n.url === '/work')
    const item = { label: 'Learning', url: '/learning', inHeader: true }
    const next =
      at === -1
        ? [...navItems, item]
        : [...navItems.slice(0, at + 1), item, ...navItems.slice(at + 1)]
    await payload.updateGlobal({
      slug: 'settings',
      data: { navItems: next },
      depth: 0,
      req,
      context: { disableRevalidate: true },
    })
    payload.logger.info('Added “Learning” to the site menu')
  }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // The “Learning” menu item added in up() stays: it may have been there
  // already, and the learning section outlives this migration.
  await db.run(sql`CREATE TABLE \`notes_takeaways\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`notes\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`notes_takeaways_order_idx\` ON \`notes_takeaways\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`notes_takeaways_parent_id_idx\` ON \`notes_takeaways\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_notes_v_version_takeaways\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_notes_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_notes_v_version_takeaways_order_idx\` ON \`_notes_v_version_takeaways\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_version_takeaways_parent_id_idx\` ON \`_notes_v_version_takeaways\` (\`_parent_id\`);`)
  await db.run(sql`DROP TABLE \`sources\`;`)
  await db.run(sql`DROP TABLE \`sources_rels\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_payload_locked_documents_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`posts_id\` integer,
  	\`journal_id\` integer,
  	\`projects_id\` integer,
  	\`courses_id\` integer,
  	\`notes_id\` integer,
  	\`books_id\` integer,
  	\`tracks_id\` integer,
  	\`pages_id\` integer,
  	\`categories_id\` integer,
  	\`tags_id\` integer,
  	\`series_id\` integer,
  	\`media_id\` integer,
  	\`messages_id\` integer,
  	\`users_id\` integer,
  	\`redirects_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_locked_documents\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`posts_id\`) REFERENCES \`posts\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`journal_id\`) REFERENCES \`journal\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`projects_id\`) REFERENCES \`projects\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`courses_id\`) REFERENCES \`courses\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`notes_id\`) REFERENCES \`notes\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`books_id\`) REFERENCES \`books\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`tracks_id\`) REFERENCES \`tracks\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`pages_id\`) REFERENCES \`pages\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`categories_id\`) REFERENCES \`categories\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`tags_id\`) REFERENCES \`tags\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`series_id\`) REFERENCES \`series\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`messages_id\`) REFERENCES \`messages\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`redirects_id\`) REFERENCES \`redirects\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_payload_locked_documents_rels\`("id", "order", "parent_id", "path", "posts_id", "journal_id", "projects_id", "courses_id", "notes_id", "books_id", "tracks_id", "pages_id", "categories_id", "tags_id", "series_id", "media_id", "messages_id", "users_id", "redirects_id") SELECT "id", "order", "parent_id", "path", "posts_id", "journal_id", "projects_id", "courses_id", "notes_id", "books_id", "tracks_id", "pages_id", "categories_id", "tags_id", "series_id", "media_id", "messages_id", "users_id", "redirects_id" FROM \`payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(sql`ALTER TABLE \`__new_payload_locked_documents_rels\` RENAME TO \`payload_locked_documents_rels\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_order_idx\` ON \`payload_locked_documents_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_parent_idx\` ON \`payload_locked_documents_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_path_idx\` ON \`payload_locked_documents_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_posts_id_idx\` ON \`payload_locked_documents_rels\` (\`posts_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_journal_id_idx\` ON \`payload_locked_documents_rels\` (\`journal_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_projects_id_idx\` ON \`payload_locked_documents_rels\` (\`projects_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_courses_id_idx\` ON \`payload_locked_documents_rels\` (\`courses_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_notes_id_idx\` ON \`payload_locked_documents_rels\` (\`notes_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_books_id_idx\` ON \`payload_locked_documents_rels\` (\`books_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_tracks_id_idx\` ON \`payload_locked_documents_rels\` (\`tracks_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_pages_id_idx\` ON \`payload_locked_documents_rels\` (\`pages_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_categories_id_idx\` ON \`payload_locked_documents_rels\` (\`categories_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_tags_id_idx\` ON \`payload_locked_documents_rels\` (\`tags_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_series_id_idx\` ON \`payload_locked_documents_rels\` (\`series_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_media_id_idx\` ON \`payload_locked_documents_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_messages_id_idx\` ON \`payload_locked_documents_rels\` (\`messages_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_users_id_idx\` ON \`payload_locked_documents_rels\` (\`users_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_redirects_id_idx\` ON \`payload_locked_documents_rels\` (\`redirects_id\`);`)
  await db.run(sql`DROP INDEX \`notes_area_idx\`;`)
  await db.run(sql`ALTER TABLE \`notes\` DROP COLUMN \`takeaways\`;`)
  await db.run(sql`ALTER TABLE \`notes\` DROP COLUMN \`area\`;`)
  await db.run(sql`DROP INDEX \`_notes_v_version_version_area_idx\`;`)
  await db.run(sql`ALTER TABLE \`_notes_v\` DROP COLUMN \`version_takeaways\`;`)
  await db.run(sql`ALTER TABLE \`_notes_v\` DROP COLUMN \`version_area\`;`)
}
