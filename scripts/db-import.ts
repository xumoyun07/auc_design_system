import { sql } from 'drizzle-orm';
import { closePool, db } from '../src/db/client.ts';
import {
  newsArticles,
  newsTranslations,
  pages,
  pageTranslations,
  programmeTranslations,
  programmes,
  schoolTranslations,
  schools,
  settings,
} from '../src/db/schema.ts';
import { NEWS_ARTICLES, PROGRAMMES, SCHOOLS } from '../src/data/programmes.ts';

const STATIC_PAGES: Array<{ slug: string; template: string; title: string }> = [
  { slug: 'home', template: 'home', title: 'Home' },
  { slug: 'programmes', template: 'programmes-index', title: 'All Academic Programmes' },
  { slug: 'programme', template: 'programme-detail', title: 'Programme' },
  { slug: 'schools', template: 'schools-index', title: 'Schools' },
  { slug: 'school', template: 'school-detail', title: 'School' },
  { slug: 'admissions', template: 'admissions', title: 'Admissions' },
  { slug: 'fees', template: 'fees', title: 'Fees and Payment' },
  { slug: 'news', template: 'news-index', title: 'Campus News' },
  { slug: 'article', template: 'article', title: 'News article' },
  { slug: 'research', template: 'research', title: 'Research' },
  { slug: 'campus-life', template: 'campus-life', title: 'Campus Life' },
  { slug: 'language-centre', template: 'language-centre', title: 'Language Centre' },
  { slug: 'about', template: 'about', title: 'About ALFA' },
  { slug: 'agents', template: 'agents', title: 'Become an Agent' },
  { slug: 'contact', template: 'contact', title: 'Contact' },
  { slug: 'privacy', template: 'privacy', title: 'Privacy Notice' },
  { slug: 'accessibility', template: 'accessibility', title: 'Accessibility and Mobile' },
  { slug: 'url-map', template: 'url-map', title: 'Legacy URL Map' },
  { slug: 'not-found', template: 'not-found', title: 'Page Not Found' },
];

async function main() {
  await db.execute(
    sql`TRUNCATE TABLE audit_log, settings, media, users, page_translations, pages, news_translations, news_articles, programme_translations, programmes, school_translations, schools RESTART IDENTITY CASCADE`
  );

  const schoolIdBySlug = new Map<string, number>();
  for (const school of SCHOOLS) {
    const [row] = await db
      .insert(schools)
      .values({
        slug: school.slug,
        shortName: school.shortName,
        dean: school.dean,
        deanRole: school.deanRole,
        heroPhoto: school.heroPhoto ?? null,
        heroCaption: school.heroCaption,
        heroAlt: school.heroAlt,
        facilities: school.facilities,
        faculty: school.facultyMembers,
        published: true,
      })
      .returning({ id: schools.id });
    schoolIdBySlug.set(school.slug, row.id);
    await db.insert(schoolTranslations).values([
      { schoolId: row.id, locale: 'en', name: school.name, summary: school.summary },
      { schoolId: row.id, locale: 'ms', name: school.nameMs, summary: school.summaryMs },
    ]);
  }

  for (const programme of PROGRAMMES) {
    const schoolId = schoolIdBySlug.get(programme.schoolSlug);
    if (!schoolId) throw new Error('Missing school for programme ' + programme.slug);
    const [row] = await db
      .insert(programmes)
      .values({
        slug: programme.slug,
        schoolId,
        level: programme.level,
        duration: programme.duration,
        credits: programme.credits,
        modes: programme.modes,
        intakes: programme.intakes,
        mqaCode: programme.mqaCode,
        feeMyrPerYear: programme.feeMyrPerYear,
        feeUsdPerYear: programme.feeUsdPerYear,
        depositMyr: programme.depositMyr,
        englishRequirement: programme.englishRequirement,
        entryRoutes: programme.entryRoutes,
        semesters: programme.semesters,
        careers: programme.careers,
        featured: programme.featured ?? false,
        photoSlot: programme.photoSlot ?? null,
        photoCaption: programme.photoCaption,
        photoPlaceholder: programme.photoPlaceholder,
        published: false,
      })
      .returning({ id: programmes.id });
    await db.insert(programmeTranslations).values({
      programmeId: row.id,
      locale: 'en',
      title: programme.title,
    });
  }

  for (const article of NEWS_ARTICLES) {
    const [row] = await db
      .insert(newsArticles)
      .values({
        slug: article.slug,
        sourceSlug: article.sourceSlug,
        source: article.source,
        category: article.category,
        publishedAt: article.date,
        author: article.author ?? null,
        readTime: article.readTime ?? null,
        featured: article.featured ?? false,
        image: article.image ?? null,
        imageCaption: article.imageCaption,
        imageAlt: article.imageAlt,
        published: false,
      })
      .returning({ id: newsArticles.id });
    await db.insert(newsTranslations).values({
      articleId: row.id,
      locale: 'en',
      title: article.title,
      titleShort: article.titleShort ?? null,
      excerpt: article.excerpt,
      body: article.body,
    });
  }

  for (const page of STATIC_PAGES) {
    const [row] = await db
      .insert(pages)
      .values({ slug: page.slug, template: page.template, published: false })
      .returning({ id: pages.id });
    await db.insert(pageTranslations).values({
      pageId: row.id,
      locale: 'en',
      title: page.title,
    });
  }

  await db.insert(settings).values([
    { key: 'site.name', value: { value: 'ALFA University College' } },
    { key: 'i18n.defaultLocale', value: { value: 'en' } },
    { key: 'i18n.locales', value: { value: ['en', 'ms'] } },
  ]);

  console.log('imported schools:', SCHOOLS.length);
  console.log('imported programmes:', PROGRAMMES.length);
  console.log('imported news:', NEWS_ARTICLES.length);
  console.log('imported pages:', STATIC_PAGES.length);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePool();
  });
