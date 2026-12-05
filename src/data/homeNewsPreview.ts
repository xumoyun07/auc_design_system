import type { NewsArticle } from './catalog.ts';

/**
 * Lightweight preview of the 4 most recent articles from news.json for the PublicHome
 * front-page band so the initial bundle does not download the 881 kB full WordPress archive.
 * Guarded by unit test against NEWS_ARTICLES.slice(0, 4) and NEWS_ARTICLES.length.
 */
export const NEWS_TOTAL_COUNT = 163;

export const HOME_NEWS_PREVIEW: NewsArticle[] = [
  {
    slug: 'integrating-sdg-education-into-every-academic-discipline-through-inclusive-curricula-experiential-learning-research-innovation-and-community-engagement',
    sourceSlug:
      'integrating-sdg-education-into-every-academic-discipline-through-inclusive-curricula-experiential-learning-research-innovation-and-community-engagement',
    source: 'alfa.edu.my WordPress archive',
    title:
      'Integrating SDG education into every academic discipline through inclusive curricula, experiential…',
    titleShort: 'Integrating SDG education into every academic discipline',
    category: 'Highlights',
    date: '2026-11-08',
    author: 'ALFA University College',
    readTime: '6 min read',
    imageCaption: '[PHOTO — 16:9] Institutional archive image for this article, USJ 1 campus.',
    imageAlt: 'Integrating SDG education into every academic discipline',
    excerpt:
      'Alfa University College (AUC), Malaysia, is committed to ensuring that every student acquires meaningful knowledge, practical competencies and a strong sense of social…',
    body: [],
  },
  {
    slug: 'strengthening-sustainability-knowledge-awareness-and-practical-competencies-through-student-assessment-academic-evaluation-and-evidence-based-educational-improvement',
    sourceSlug:
      'strengthening-sustainability-knowledge-awareness-and-practical-competencies-through-student-assessment-academic-evaluation-and-evidence-based-educational-improvement',
    source: 'alfa.edu.my WordPress archive',
    title:
      'Strengthening sustainability knowledge, awareness and practical competencies through student assessment,…',
    titleShort: 'Strengthening sustainability knowledge, awareness and practical competencies',
    category: 'SDG-17',
    date: '2026-11-08',
    author: 'ALFA University College',
    readTime: '6 min read',
    imageCaption: '[PHOTO — 16:9] Institutional archive image for this article, USJ 1 campus.',
    imageAlt: 'Strengthening sustainability knowledge, awareness and practical competencies',
    excerpt:
      'Alfa University College (AUC), Malaysia, is committed to developing graduates who possess the knowledge, competencies and ethical awareness required to contribute…',
    body: [],
  },
  {
    slug: 'advancing-inclusion-through-accessible-education-financial-support-equal-opportunity-and-community-empowerment',
    sourceSlug:
      'advancing-inclusion-through-accessible-education-financial-support-equal-opportunity-and-community-empowerment',
    source: 'alfa.edu.my WordPress archive',
    title:
      'Advancing inclusion through accessible education, financial support, equal opportunity and community…',
    titleShort: 'Advancing inclusion through accessible education, financial support, equal…',
    category: 'SDG-17',
    date: '2026-11-08',
    author: 'ALFA University College',
    readTime: '6 min read',
    imageCaption: '[PHOTO — 16:9] Institutional archive image for this article, USJ 1 campus.',
    imageAlt: 'Advancing inclusion through accessible education, financial support, equal…',
    excerpt:
      'Alfa University College (AUC), Malaysia, is committed to advancing Sustainable Development Goal 10 (Reduced Inequalities) by promoting equitable educational…',
    body: [],
  },
  {
    slug: 'strengthening-technological-education-applied-research-digital-innovation-and-industry-collaboration',
    sourceSlug:
      'strengthening-technological-education-applied-research-digital-innovation-and-industry-collaboration',
    source: 'alfa.edu.my WordPress archive',
    title:
      'Strengthening technological education, applied research, digital innovation and industry collaboration',
    titleShort: 'Strengthening technological education, applied research, digital…',
    category: 'SDG-17',
    date: '2026-11-07',
    author: 'ALFA University College',
    readTime: '3 min read',
    imageCaption: '[PHOTO — 16:9] Institutional archive image for this article, USJ 1 campus.',
    imageAlt: 'Strengthening technological education, applied research, digital…',
    excerpt:
      'Alfa University College (AUC), Malaysia, recognises the importance of technological innovation, resilient infrastructure and collaboration between higher education and…',
    body: [],
  },
];
