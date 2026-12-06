import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export type Locale = 'en' | 'ms';
export type StudyLevel = 'Foundation' | 'Certificate' | 'Diploma' | "Bachelor's" | "Master's" | 'PhD';
export type FacultyMember = { name: string; title: string; specialty: string };
export type Semester = { semester: string; modules: string[] };

export const schools = pgTable(
  'schools',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull(),
    shortName: text('short_name').notNull(),
    dean: text('dean').notNull(),
    deanRole: text('dean_role').notNull(),
    heroPhoto: text('hero_photo'),
    heroCaption: text('hero_caption').notNull().default(''),
    heroAlt: text('hero_alt').notNull().default(''),
    facilities: jsonb('facilities').$type<string[]>().notNull().default([]),
    faculty: jsonb('faculty').$type<FacultyMember[]>().notNull().default([]),
    published: boolean('published').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('schools_slug_key').on(table.slug)]
);

export const schoolTranslations = pgTable(
  'school_translations',
  {
    id: serial('id').primaryKey(),
    schoolId: integer('school_id').notNull().references(() => schools.id, { onDelete: 'cascade' }),
    locale: text('locale').$type<Locale>().notNull(),
    name: text('name').notNull(),
    summary: text('summary').notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('school_translations_school_locale_key').on(table.schoolId, table.locale)]
);

export const programmes = pgTable(
  'programmes',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull(),
    schoolId: integer('school_id').notNull().references(() => schools.id, { onDelete: 'restrict' }),
    level: text('level').$type<StudyLevel>().notNull(),
    duration: text('duration').notNull(),
    credits: integer('credits'),
    modes: jsonb('modes').$type<string[]>().notNull().default([]),
    intakes: jsonb('intakes').$type<string[]>().notNull().default([]),
    mqaCode: text('mqa_code'),
    feeMyrPerYear: integer('fee_myr_per_year'),
    feeUsdPerYear: integer('fee_usd_per_year'),
    depositMyr: integer('deposit_myr').notNull().default(0),
    englishRequirement: text('english_requirement').notNull().default(''),
    entryRoutes: jsonb('entry_routes').$type<string[]>().notNull().default([]),
    semesters: jsonb('semesters').$type<Semester[]>().notNull().default([]),
    careers: jsonb('careers').$type<string[]>().notNull().default([]),
    featured: boolean('featured').notNull().default(false),
    photoSlot: text('photo_slot'),
    photoCaption: text('photo_caption').notNull().default(''),
    photoPlaceholder: text('photo_placeholder').notNull().default(''),
    published: boolean('published').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('programmes_slug_key').on(table.slug),
    index('programmes_school_idx').on(table.schoolId),
    index('programmes_level_idx').on(table.level),
  ]
);

export const programmeTranslations = pgTable(
  'programme_translations',
  {
    id: serial('id').primaryKey(),
    programmeId: integer('programme_id')
      .notNull()
      .references(() => programmes.id, { onDelete: 'cascade' }),
    locale: text('locale').$type<Locale>().notNull(),
    title: text('title').notNull(),
    summary: text('summary'),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('programme_translations_programme_locale_key').on(table.programmeId, table.locale)]
);

export const newsArticles = pgTable(
  'news_articles',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull(),
    sourceSlug: text('source_slug').notNull(),
    source: text('source').notNull(),
    category: text('category').notNull(),
    publishedAt: date('published_at').notNull(),
    author: text('author'),
    readTime: text('read_time'),
    featured: boolean('featured').notNull().default(false),
    image: text('image'),
    imageCaption: text('image_caption').notNull().default(''),
    imageAlt: text('image_alt').notNull().default(''),
    published: boolean('published').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('news_articles_slug_key').on(table.slug),
    index('news_articles_date_idx').on(table.publishedAt),
    index('news_articles_category_idx').on(table.category),
  ]
);

export const newsTranslations = pgTable(
  'news_translations',
  {
    id: serial('id').primaryKey(),
    articleId: integer('article_id')
      .notNull()
      .references(() => newsArticles.id, { onDelete: 'cascade' }),
    locale: text('locale').$type<Locale>().notNull(),
    title: text('title').notNull(),
    titleShort: text('title_short'),
    excerpt: text('excerpt').notNull(),
    body: jsonb('body').$type<string[]>().notNull().default([]),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('news_translations_article_locale_key').on(table.articleId, table.locale)]
);

export const pages = pgTable(
  'pages',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull(),
    template: text('template').notNull(),
    published: boolean('published').notNull().default(false),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('pages_slug_key').on(table.slug)]
);

export const pageTranslations = pgTable(
  'page_translations',
  {
    id: serial('id').primaryKey(),
    pageId: integer('page_id').notNull().references(() => pages.id, { onDelete: 'cascade' }),
    locale: text('locale').$type<Locale>().notNull(),
    title: text('title').notNull(),
    metaDescription: text('meta_description').notNull().default(''),
    body: jsonb('body').$type<string[]>().notNull().default([]),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('page_translations_page_locale_key').on(table.pageId, table.locale)]
);

export const media = pgTable(
  'media',
  {
    id: serial('id').primaryKey(),
    filename: text('filename').notNull(),
    mimeType: text('mime_type').notNull(),
    bytes: integer('bytes').notNull(),
    width: integer('width'),
    height: integer('height'),
    altEn: text('alt_en').notNull().default(''),
    altMs: text('alt_ms').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('media_filename_key').on(table.filename)]
);

export const users = pgTable(
  'users',
  {
    id: serial('id').primaryKey(),
    googleSub: text('google_sub').notNull(),
    email: text('email').notNull(),
    role: text('role').$type<'owner' | 'editor'>().notNull().default('editor'),
    lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('users_google_sub_key').on(table.googleSub), uniqueIndex('users_email_key').on(table.email)]
);

export const auditLog = pgTable(
  'audit_log',
  {
    id: serial('id').primaryKey(),
    actorEmail: text('actor_email').notNull(),
    action: text('action').notNull(),
    entity: text('entity').notNull(),
    entityId: text('entity_id'),
    summary: text('summary').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('audit_log_created_idx').on(table.createdAt)]
);

export const settings = pgTable('settings', {
  key: text('key').primaryKey(),
  value: jsonb('value').$type<Record<string, unknown>>().notNull().default({}),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
