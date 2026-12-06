import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`courses_modules\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`week\` text,
  	\`done\` integer,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`courses\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`courses_modules_order_idx\` ON \`courses_modules\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`courses_modules_parent_id_idx\` ON \`courses_modules\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`courses_links\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`label\` text,
  	\`url\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`courses\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`courses_links_order_idx\` ON \`courses_links\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`courses_links_parent_id_idx\` ON \`courses_links\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`courses\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`code\` text,
  	\`kind\` text DEFAULT 'academic',
  	\`status\` text DEFAULT 'in-progress',
  	\`institution\` text,
  	\`instructor\` text,
  	\`academic_year\` text,
  	\`term\` text,
  	\`credits\` numeric,
  	\`start_date\` text,
  	\`end_date\` text,
  	\`summary\` text,
  	\`cover_image_id\` integer,
  	\`content\` text,
  	\`grade\` text,
  	\`show_grade\` integer,
  	\`meta_title\` text,
  	\`meta_image_id\` integer,
  	\`meta_description\` text,
  	\`meta_noindex\` integer,
  	\`slug\` text,
  	\`published_at\` text,
  	\`visibility\` text DEFAULT 'public',
  	\`track_id\` integer,
  	\`reading_time\` numeric,
  	\`word_count\` numeric,
  	\`search_text\` text,
  	\`auto_excerpt\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`cover_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`track_id\`) REFERENCES \`tracks\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`courses_academic_year_idx\` ON \`courses\` (\`academic_year\`);`)
  await db.run(sql`CREATE INDEX \`courses_start_date_idx\` ON \`courses\` (\`start_date\`);`)
  await db.run(sql`CREATE INDEX \`courses_cover_image_idx\` ON \`courses\` (\`cover_image_id\`);`)
  await db.run(sql`CREATE INDEX \`courses_meta_meta_image_idx\` ON \`courses\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`courses_slug_idx\` ON \`courses\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`courses_published_at_idx\` ON \`courses\` (\`published_at\`);`)
  await db.run(sql`CREATE INDEX \`courses_visibility_idx\` ON \`courses\` (\`visibility\`);`)
  await db.run(sql`CREATE INDEX \`courses_track_idx\` ON \`courses\` (\`track_id\`);`)
  await db.run(sql`CREATE INDEX \`courses_updated_at_idx\` ON \`courses\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`courses_created_at_idx\` ON \`courses\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`courses__status_idx\` ON \`courses\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`courses_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`tags_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`courses\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`tags_id\`) REFERENCES \`tags\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`courses_rels_order_idx\` ON \`courses_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`courses_rels_parent_idx\` ON \`courses_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`courses_rels_path_idx\` ON \`courses_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`courses_rels_tags_id_idx\` ON \`courses_rels\` (\`tags_id\`);`)
  await db.run(sql`CREATE TABLE \`_courses_v_version_modules\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`week\` text,
  	\`done\` integer,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_courses_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_courses_v_version_modules_order_idx\` ON \`_courses_v_version_modules\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_version_modules_parent_id_idx\` ON \`_courses_v_version_modules\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_courses_v_version_links\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`label\` text,
  	\`url\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_courses_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_courses_v_version_links_order_idx\` ON \`_courses_v_version_links\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_version_links_parent_id_idx\` ON \`_courses_v_version_links\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_courses_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_title\` text,
  	\`version_code\` text,
  	\`version_kind\` text DEFAULT 'academic',
  	\`version_status\` text DEFAULT 'in-progress',
  	\`version_institution\` text,
  	\`version_instructor\` text,
  	\`version_academic_year\` text,
  	\`version_term\` text,
  	\`version_credits\` numeric,
  	\`version_start_date\` text,
  	\`version_end_date\` text,
  	\`version_summary\` text,
  	\`version_cover_image_id\` integer,
  	\`version_content\` text,
  	\`version_grade\` text,
  	\`version_show_grade\` integer,
  	\`version_meta_title\` text,
  	\`version_meta_image_id\` integer,
  	\`version_meta_description\` text,
  	\`version_meta_noindex\` integer,
  	\`version_slug\` text,
  	\`version_published_at\` text,
  	\`version_visibility\` text DEFAULT 'public',
  	\`version_track_id\` integer,
  	\`version_reading_time\` numeric,
  	\`version_word_count\` numeric,
  	\`version_search_text\` text,
  	\`version_auto_excerpt\` text,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`courses\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_cover_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_track_id\`) REFERENCES \`tracks\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_courses_v_parent_idx\` ON \`_courses_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_version_version_academic_year_idx\` ON \`_courses_v\` (\`version_academic_year\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_version_version_start_date_idx\` ON \`_courses_v\` (\`version_start_date\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_version_version_cover_image_idx\` ON \`_courses_v\` (\`version_cover_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_version_meta_version_meta_image_idx\` ON \`_courses_v\` (\`version_meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_version_version_slug_idx\` ON \`_courses_v\` (\`version_slug\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_version_version_published_at_idx\` ON \`_courses_v\` (\`version_published_at\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_version_version_visibility_idx\` ON \`_courses_v\` (\`version_visibility\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_version_version_track_idx\` ON \`_courses_v\` (\`version_track_id\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_version_version_updated_at_idx\` ON \`_courses_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_version_version_created_at_idx\` ON \`_courses_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_version_version__status_idx\` ON \`_courses_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_created_at_idx\` ON \`_courses_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_updated_at_idx\` ON \`_courses_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_latest_idx\` ON \`_courses_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_autosave_idx\` ON \`_courses_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`_courses_v_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`tags_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`_courses_v\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`tags_id\`) REFERENCES \`tags\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_courses_v_rels_order_idx\` ON \`_courses_v_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_rels_parent_idx\` ON \`_courses_v_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_rels_path_idx\` ON \`_courses_v_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`_courses_v_rels_tags_id_idx\` ON \`_courses_v_rels\` (\`tags_id\`);`)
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
  await db.run(sql`CREATE TABLE \`notes_questions\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text,
  	\`answered\` integer,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`notes\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`notes_questions_order_idx\` ON \`notes_questions\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`notes_questions_parent_id_idx\` ON \`notes_questions\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`notes_links\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`label\` text,
  	\`url\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`notes\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`notes_links_order_idx\` ON \`notes_links\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`notes_links_parent_id_idx\` ON \`notes_links\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`notes\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`type\` text DEFAULT 'study',
  	\`course_id\` integer,
  	\`track_id\` integer,
  	\`content\` text,
  	\`week\` text,
  	\`study_minutes\` numeric,
  	\`book_id\` integer,
  	\`project_id\` integer,
  	\`cover_image_id\` integer,
  	\`meta_title\` text,
  	\`meta_image_id\` integer,
  	\`meta_description\` text,
  	\`meta_noindex\` integer,
  	\`slug\` text,
  	\`published_at\` text,
  	\`visibility\` text DEFAULT 'public',
  	\`reading_time\` numeric,
  	\`word_count\` numeric,
  	\`search_text\` text,
  	\`auto_excerpt\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`course_id\`) REFERENCES \`courses\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`track_id\`) REFERENCES \`tracks\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`book_id\`) REFERENCES \`books\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`project_id\`) REFERENCES \`projects\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`cover_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`notes_course_idx\` ON \`notes\` (\`course_id\`);`)
  await db.run(sql`CREATE INDEX \`notes_track_idx\` ON \`notes\` (\`track_id\`);`)
  await db.run(sql`CREATE INDEX \`notes_book_idx\` ON \`notes\` (\`book_id\`);`)
  await db.run(sql`CREATE INDEX \`notes_project_idx\` ON \`notes\` (\`project_id\`);`)
  await db.run(sql`CREATE INDEX \`notes_cover_image_idx\` ON \`notes\` (\`cover_image_id\`);`)
  await db.run(sql`CREATE INDEX \`notes_meta_meta_image_idx\` ON \`notes\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`notes_slug_idx\` ON \`notes\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`notes_published_at_idx\` ON \`notes\` (\`published_at\`);`)
  await db.run(sql`CREATE INDEX \`notes_visibility_idx\` ON \`notes\` (\`visibility\`);`)
  await db.run(sql`CREATE INDEX \`notes_updated_at_idx\` ON \`notes\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`notes_created_at_idx\` ON \`notes\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`notes__status_idx\` ON \`notes\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`notes_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`tags_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`notes\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`tags_id\`) REFERENCES \`tags\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`notes_rels_order_idx\` ON \`notes_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`notes_rels_parent_idx\` ON \`notes_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`notes_rels_path_idx\` ON \`notes_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`notes_rels_tags_id_idx\` ON \`notes_rels\` (\`tags_id\`);`)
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
  await db.run(sql`CREATE TABLE \`_notes_v_version_questions\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`text\` text,
  	\`answered\` integer,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_notes_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_notes_v_version_questions_order_idx\` ON \`_notes_v_version_questions\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_version_questions_parent_id_idx\` ON \`_notes_v_version_questions\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_notes_v_version_links\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`label\` text,
  	\`url\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_notes_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_notes_v_version_links_order_idx\` ON \`_notes_v_version_links\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_version_links_parent_id_idx\` ON \`_notes_v_version_links\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_notes_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_title\` text,
  	\`version_type\` text DEFAULT 'study',
  	\`version_course_id\` integer,
  	\`version_track_id\` integer,
  	\`version_content\` text,
  	\`version_week\` text,
  	\`version_study_minutes\` numeric,
  	\`version_book_id\` integer,
  	\`version_project_id\` integer,
  	\`version_cover_image_id\` integer,
  	\`version_meta_title\` text,
  	\`version_meta_image_id\` integer,
  	\`version_meta_description\` text,
  	\`version_meta_noindex\` integer,
  	\`version_slug\` text,
  	\`version_published_at\` text,
  	\`version_visibility\` text DEFAULT 'public',
  	\`version_reading_time\` numeric,
  	\`version_word_count\` numeric,
  	\`version_search_text\` text,
  	\`version_auto_excerpt\` text,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`notes\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_course_id\`) REFERENCES \`courses\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_track_id\`) REFERENCES \`tracks\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_book_id\`) REFERENCES \`books\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_project_id\`) REFERENCES \`projects\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_cover_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_notes_v_parent_idx\` ON \`_notes_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_version_version_course_idx\` ON \`_notes_v\` (\`version_course_id\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_version_version_track_idx\` ON \`_notes_v\` (\`version_track_id\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_version_version_book_idx\` ON \`_notes_v\` (\`version_book_id\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_version_version_project_idx\` ON \`_notes_v\` (\`version_project_id\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_version_version_cover_image_idx\` ON \`_notes_v\` (\`version_cover_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_version_meta_version_meta_image_idx\` ON \`_notes_v\` (\`version_meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_version_version_slug_idx\` ON \`_notes_v\` (\`version_slug\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_version_version_published_at_idx\` ON \`_notes_v\` (\`version_published_at\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_version_version_visibility_idx\` ON \`_notes_v\` (\`version_visibility\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_version_version_updated_at_idx\` ON \`_notes_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_version_version_created_at_idx\` ON \`_notes_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_version_version__status_idx\` ON \`_notes_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_created_at_idx\` ON \`_notes_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_updated_at_idx\` ON \`_notes_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_latest_idx\` ON \`_notes_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_autosave_idx\` ON \`_notes_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`_notes_v_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`tags_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`_notes_v\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`tags_id\`) REFERENCES \`tags\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_notes_v_rels_order_idx\` ON \`_notes_v_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_rels_parent_idx\` ON \`_notes_v_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_rels_path_idx\` ON \`_notes_v_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`_notes_v_rels_tags_id_idx\` ON \`_notes_v_rels\` (\`tags_id\`);`)
  await db.run(sql`CREATE TABLE \`books_highlights\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`quote\` text,
  	\`location\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`books\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`books_highlights_order_idx\` ON \`books_highlights\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`books_highlights_parent_id_idx\` ON \`books_highlights\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`books\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`author\` text,
  	\`status\` text DEFAULT 'reading',
  	\`rating\` text,
  	\`format\` text,
  	\`started_at\` text,
  	\`finished_at\` text,
  	\`pages\` numeric,
  	\`summary\` text,
  	\`cover_image_id\` integer,
  	\`link\` text,
  	\`course_id\` integer,
  	\`track_id\` integer,
  	\`content\` text,
  	\`meta_title\` text,
  	\`meta_image_id\` integer,
  	\`meta_description\` text,
  	\`meta_noindex\` integer,
  	\`slug\` text,
  	\`published_at\` text,
  	\`visibility\` text DEFAULT 'public',
  	\`favourite\` integer,
  	\`reading_time\` numeric,
  	\`word_count\` numeric,
  	\`search_text\` text,
  	\`auto_excerpt\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`cover_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`course_id\`) REFERENCES \`courses\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`track_id\`) REFERENCES \`tracks\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`books_started_at_idx\` ON \`books\` (\`started_at\`);`)
  await db.run(sql`CREATE INDEX \`books_finished_at_idx\` ON \`books\` (\`finished_at\`);`)
  await db.run(sql`CREATE INDEX \`books_cover_image_idx\` ON \`books\` (\`cover_image_id\`);`)
  await db.run(sql`CREATE INDEX \`books_course_idx\` ON \`books\` (\`course_id\`);`)
  await db.run(sql`CREATE INDEX \`books_track_idx\` ON \`books\` (\`track_id\`);`)
  await db.run(sql`CREATE INDEX \`books_meta_meta_image_idx\` ON \`books\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`books_slug_idx\` ON \`books\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`books_published_at_idx\` ON \`books\` (\`published_at\`);`)
  await db.run(sql`CREATE INDEX \`books_visibility_idx\` ON \`books\` (\`visibility\`);`)
  await db.run(sql`CREATE INDEX \`books_updated_at_idx\` ON \`books\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`books_created_at_idx\` ON \`books\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`books__status_idx\` ON \`books\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`books_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`tags_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`books\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`tags_id\`) REFERENCES \`tags\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`books_rels_order_idx\` ON \`books_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`books_rels_parent_idx\` ON \`books_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`books_rels_path_idx\` ON \`books_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`books_rels_tags_id_idx\` ON \`books_rels\` (\`tags_id\`);`)
  await db.run(sql`CREATE TABLE \`_books_v_version_highlights\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`quote\` text,
  	\`location\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_books_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_books_v_version_highlights_order_idx\` ON \`_books_v_version_highlights\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_highlights_parent_id_idx\` ON \`_books_v_version_highlights\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_books_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_title\` text,
  	\`version_author\` text,
  	\`version_status\` text DEFAULT 'reading',
  	\`version_rating\` text,
  	\`version_format\` text,
  	\`version_started_at\` text,
  	\`version_finished_at\` text,
  	\`version_pages\` numeric,
  	\`version_summary\` text,
  	\`version_cover_image_id\` integer,
  	\`version_link\` text,
  	\`version_course_id\` integer,
  	\`version_track_id\` integer,
  	\`version_content\` text,
  	\`version_meta_title\` text,
  	\`version_meta_image_id\` integer,
  	\`version_meta_description\` text,
  	\`version_meta_noindex\` integer,
  	\`version_slug\` text,
  	\`version_published_at\` text,
  	\`version_visibility\` text DEFAULT 'public',
  	\`version_favourite\` integer,
  	\`version_reading_time\` numeric,
  	\`version_word_count\` numeric,
  	\`version_search_text\` text,
  	\`version_auto_excerpt\` text,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`books\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_cover_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_course_id\`) REFERENCES \`courses\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_track_id\`) REFERENCES \`tracks\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_books_v_parent_idx\` ON \`_books_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_version_started_at_idx\` ON \`_books_v\` (\`version_started_at\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_version_finished_at_idx\` ON \`_books_v\` (\`version_finished_at\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_version_cover_image_idx\` ON \`_books_v\` (\`version_cover_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_version_course_idx\` ON \`_books_v\` (\`version_course_id\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_version_track_idx\` ON \`_books_v\` (\`version_track_id\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_meta_version_meta_image_idx\` ON \`_books_v\` (\`version_meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_version_slug_idx\` ON \`_books_v\` (\`version_slug\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_version_published_at_idx\` ON \`_books_v\` (\`version_published_at\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_version_visibility_idx\` ON \`_books_v\` (\`version_visibility\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_version_updated_at_idx\` ON \`_books_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_version_created_at_idx\` ON \`_books_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_version__status_idx\` ON \`_books_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_created_at_idx\` ON \`_books_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_updated_at_idx\` ON \`_books_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_latest_idx\` ON \`_books_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_autosave_idx\` ON \`_books_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`_books_v_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`tags_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`_books_v\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`tags_id\`) REFERENCES \`tags\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_books_v_rels_order_idx\` ON \`_books_v_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_rels_parent_idx\` ON \`_books_v_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_rels_path_idx\` ON \`_books_v_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_rels_tags_id_idx\` ON \`_books_v_rels\` (\`tags_id\`);`)
  await db.run(sql`CREATE TABLE \`tracks_goals\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text,
  	\`done\` integer,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`tracks\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`tracks_goals_order_idx\` ON \`tracks_goals\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`tracks_goals_parent_id_idx\` ON \`tracks_goals\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`tracks_resources\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`label\` text,
  	\`url\` text,
  	\`kind\` text,
  	\`done\` integer,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`tracks\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`tracks_resources_order_idx\` ON \`tracks_resources\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`tracks_resources_parent_id_idx\` ON \`tracks_resources\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`tracks\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`emoji\` text,
  	\`status\` text DEFAULT 'learning',
  	\`started_at\` text,
  	\`summary\` text,
  	\`content\` text,
  	\`meta_title\` text,
  	\`meta_image_id\` integer,
  	\`meta_description\` text,
  	\`meta_noindex\` integer,
  	\`slug\` text,
  	\`published_at\` text,
  	\`visibility\` text DEFAULT 'public',
  	\`sort_order\` numeric DEFAULT 100,
  	\`reading_time\` numeric,
  	\`word_count\` numeric,
  	\`search_text\` text,
  	\`auto_excerpt\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`tracks_meta_meta_image_idx\` ON \`tracks\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`tracks_slug_idx\` ON \`tracks\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`tracks_published_at_idx\` ON \`tracks\` (\`published_at\`);`)
  await db.run(sql`CREATE INDEX \`tracks_visibility_idx\` ON \`tracks\` (\`visibility\`);`)
  await db.run(sql`CREATE INDEX \`tracks_updated_at_idx\` ON \`tracks\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`tracks_created_at_idx\` ON \`tracks\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`tracks__status_idx\` ON \`tracks\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`tracks_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`tags_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`tracks\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`tags_id\`) REFERENCES \`tags\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`tracks_rels_order_idx\` ON \`tracks_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`tracks_rels_parent_idx\` ON \`tracks_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`tracks_rels_path_idx\` ON \`tracks_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`tracks_rels_tags_id_idx\` ON \`tracks_rels\` (\`tags_id\`);`)
  await db.run(sql`CREATE TABLE \`_tracks_v_version_goals\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`text\` text,
  	\`done\` integer,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_tracks_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_tracks_v_version_goals_order_idx\` ON \`_tracks_v_version_goals\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_tracks_v_version_goals_parent_id_idx\` ON \`_tracks_v_version_goals\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_tracks_v_version_resources\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`label\` text,
  	\`url\` text,
  	\`kind\` text,
  	\`done\` integer,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_tracks_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_tracks_v_version_resources_order_idx\` ON \`_tracks_v_version_resources\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_tracks_v_version_resources_parent_id_idx\` ON \`_tracks_v_version_resources\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_tracks_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_title\` text,
  	\`version_emoji\` text,
  	\`version_status\` text DEFAULT 'learning',
  	\`version_started_at\` text,
  	\`version_summary\` text,
  	\`version_content\` text,
  	\`version_meta_title\` text,
  	\`version_meta_image_id\` integer,
  	\`version_meta_description\` text,
  	\`version_meta_noindex\` integer,
  	\`version_slug\` text,
  	\`version_published_at\` text,
  	\`version_visibility\` text DEFAULT 'public',
  	\`version_sort_order\` numeric DEFAULT 100,
  	\`version_reading_time\` numeric,
  	\`version_word_count\` numeric,
  	\`version_search_text\` text,
  	\`version_auto_excerpt\` text,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`tracks\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_tracks_v_parent_idx\` ON \`_tracks_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_tracks_v_version_meta_version_meta_image_idx\` ON \`_tracks_v\` (\`version_meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_tracks_v_version_version_slug_idx\` ON \`_tracks_v\` (\`version_slug\`);`)
  await db.run(sql`CREATE INDEX \`_tracks_v_version_version_published_at_idx\` ON \`_tracks_v\` (\`version_published_at\`);`)
  await db.run(sql`CREATE INDEX \`_tracks_v_version_version_visibility_idx\` ON \`_tracks_v\` (\`version_visibility\`);`)
  await db.run(sql`CREATE INDEX \`_tracks_v_version_version_updated_at_idx\` ON \`_tracks_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_tracks_v_version_version_created_at_idx\` ON \`_tracks_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_tracks_v_version_version__status_idx\` ON \`_tracks_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_tracks_v_created_at_idx\` ON \`_tracks_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_tracks_v_updated_at_idx\` ON \`_tracks_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_tracks_v_latest_idx\` ON \`_tracks_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_tracks_v_autosave_idx\` ON \`_tracks_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`_tracks_v_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`tags_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`_tracks_v\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`tags_id\`) REFERENCES \`tags\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_tracks_v_rels_order_idx\` ON \`_tracks_v_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`_tracks_v_rels_parent_idx\` ON \`_tracks_v_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_tracks_v_rels_path_idx\` ON \`_tracks_v_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`_tracks_v_rels_tags_id_idx\` ON \`_tracks_v_rels\` (\`tags_id\`);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`courses_id\` integer REFERENCES courses(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`notes_id\` integer REFERENCES notes(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`books_id\` integer REFERENCES books(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`tracks_id\` integer REFERENCES tracks(id);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_courses_id_idx\` ON \`payload_locked_documents_rels\` (\`courses_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_notes_id_idx\` ON \`payload_locked_documents_rels\` (\`notes_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_books_id_idx\` ON \`payload_locked_documents_rels\` (\`books_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_tracks_id_idx\` ON \`payload_locked_documents_rels\` (\`tracks_id\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // Foreign-key checks off for the whole teardown: the locked-documents table
  // points at every one of these, so dropping them one by one trips over the
  // ones already gone. Children still go first.
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`DROP TABLE \`notes_takeaways\`;`)
  await db.run(sql`DROP TABLE \`notes_questions\`;`)
  await db.run(sql`DROP TABLE \`notes_links\`;`)
  await db.run(sql`DROP TABLE \`notes_rels\`;`)
  await db.run(sql`DROP TABLE \`_notes_v_version_takeaways\`;`)
  await db.run(sql`DROP TABLE \`_notes_v_version_questions\`;`)
  await db.run(sql`DROP TABLE \`_notes_v_version_links\`;`)
  await db.run(sql`DROP TABLE \`_notes_v_rels\`;`)
  await db.run(sql`DROP TABLE \`_notes_v\`;`)
  await db.run(sql`DROP TABLE \`notes\`;`)
  await db.run(sql`DROP TABLE \`books_highlights\`;`)
  await db.run(sql`DROP TABLE \`books_rels\`;`)
  await db.run(sql`DROP TABLE \`_books_v_version_highlights\`;`)
  await db.run(sql`DROP TABLE \`_books_v_rels\`;`)
  await db.run(sql`DROP TABLE \`_books_v\`;`)
  await db.run(sql`DROP TABLE \`books\`;`)
  await db.run(sql`DROP TABLE \`courses_modules\`;`)
  await db.run(sql`DROP TABLE \`courses_links\`;`)
  await db.run(sql`DROP TABLE \`courses_rels\`;`)
  await db.run(sql`DROP TABLE \`_courses_v_version_modules\`;`)
  await db.run(sql`DROP TABLE \`_courses_v_version_links\`;`)
  await db.run(sql`DROP TABLE \`_courses_v_rels\`;`)
  await db.run(sql`DROP TABLE \`_courses_v\`;`)
  await db.run(sql`DROP TABLE \`courses\`;`)
  await db.run(sql`DROP TABLE \`tracks_goals\`;`)
  await db.run(sql`DROP TABLE \`tracks_resources\`;`)
  await db.run(sql`DROP TABLE \`tracks_rels\`;`)
  await db.run(sql`DROP TABLE \`_tracks_v_version_goals\`;`)
  await db.run(sql`DROP TABLE \`_tracks_v_version_resources\`;`)
  await db.run(sql`DROP TABLE \`_tracks_v_rels\`;`)
  await db.run(sql`DROP TABLE \`_tracks_v\`;`)
  await db.run(sql`DROP TABLE \`tracks\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_payload_locked_documents_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`posts_id\` integer,
  	\`journal_id\` integer,
  	\`projects_id\` integer,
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
  await db.run(sql`INSERT INTO \`__new_payload_locked_documents_rels\`("id", "order", "parent_id", "path", "posts_id", "journal_id", "projects_id", "pages_id", "categories_id", "tags_id", "series_id", "media_id", "messages_id", "users_id", "redirects_id") SELECT "id", "order", "parent_id", "path", "posts_id", "journal_id", "projects_id", "pages_id", "categories_id", "tags_id", "series_id", "media_id", "messages_id", "users_id", "redirects_id" FROM \`payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(sql`ALTER TABLE \`__new_payload_locked_documents_rels\` RENAME TO \`payload_locked_documents_rels\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_order_idx\` ON \`payload_locked_documents_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_parent_idx\` ON \`payload_locked_documents_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_path_idx\` ON \`payload_locked_documents_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_posts_id_idx\` ON \`payload_locked_documents_rels\` (\`posts_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_journal_id_idx\` ON \`payload_locked_documents_rels\` (\`journal_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_projects_id_idx\` ON \`payload_locked_documents_rels\` (\`projects_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_pages_id_idx\` ON \`payload_locked_documents_rels\` (\`pages_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_categories_id_idx\` ON \`payload_locked_documents_rels\` (\`categories_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_tags_id_idx\` ON \`payload_locked_documents_rels\` (\`tags_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_series_id_idx\` ON \`payload_locked_documents_rels\` (\`series_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_media_id_idx\` ON \`payload_locked_documents_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_messages_id_idx\` ON \`payload_locked_documents_rels\` (\`messages_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_users_id_idx\` ON \`payload_locked_documents_rels\` (\`users_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_redirects_id_idx\` ON \`payload_locked_documents_rels\` (\`redirects_id\`);`)
}
