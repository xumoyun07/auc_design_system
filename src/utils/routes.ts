import {
  INSTITUTION_PROFILE,
  LEGACY_NEWS_REDIRECTS,
  LEGACY_URL_MAP,
  NEWS_ARTICLES,
  PROGRAMMES,
  SCHOOLS,
  type NewsArticle,
  type Programme,
  type School,
} from '../data/programmes.ts';

export interface ResolvedPagePayload {
  status: 200;
  page: string;
  slug?: string;
  tab?: string;
  title: string;
  heading: string;
  description: string;
  metaLine?: string;
  paragraphs: string[];
}

export interface ResolvedRedirectPayload {
  status: 301;
  location: string;
  legacyPath: string;
}

export interface ResolvedGonePayload {
  status: 410;
  legacyPath: string;
  note: string;
}

export interface ResolvedNotFoundPayload {
  status: 404;
  path: string;
}

export type RouteResolution =
  | ResolvedPagePayload
  | ResolvedRedirectPayload
  | ResolvedGonePayload
  | ResolvedNotFoundPayload;

/**
 * Normalizes a URL path by stripping query strings and trailing slashes,
 * safely decoding percent-encoding (case-insensitive hex), and lowercasing ASCII.
 */
export function normalizeRoutePath(rawPath: string): string {
  const withoutQuery = rawPath.split('?')[0].split('#')[0];
  let decoded = withoutQuery;
  try {
    decoded = decodeURIComponent(withoutQuery);
  } catch {
    decoded = withoutQuery;
  }
  const trimmed = decoded.replace(/\/+$/, '') || '/';
  return trimmed.toLowerCase();
}

const SCHOOL_SLUG_ALIASES: Record<string, string> = {
  'business-management-technology-accounting': 'business-management-accounting',
  'school-of-business-management-technology-accounting': 'business-management-accounting',
  'hospitality-tourism-management': 'hospitality-tourism',
  'school-of-hospitality-tourism-management': 'hospitality-tourism',
  'school-of-built-environment': 'built-environment',
  'school-of-education-language-general-studies': 'education-language-general-studies',
  'school-of-engineering': 'engineering',
  'school-of-healthcare': 'healthcare',
  'school-of-information-technology': 'information-technology',
  'school-of-visual-communication': 'visual-communication',
};

const NEWS_BY_SLUG = new Map<string, NewsArticle>();
for (const article of NEWS_ARTICLES) {
  NEWS_BY_SLUG.set(normalizeRoutePath(`/${article.slug}`).slice(1), article);
  NEWS_BY_SLUG.set(normalizeRoutePath(`/${article.sourceSlug}`).slice(1), article);
}

const PROGRAMME_BY_SLUG = new Map<string, Programme>();
for (const prog of PROGRAMMES) {
  PROGRAMME_BY_SLUG.set(prog.slug.toLowerCase(), prog);
}

const SCHOOL_BY_SLUG = new Map<string, School>();
for (const school of SCHOOLS) {
  SCHOOL_BY_SLUG.set(school.slug.toLowerCase(), school);
}

// 5 Retired URLs -> HTTP 410 Gone (verbatim from legacy-url-map-canonical.json)
const GONE_410_MAP = new Map<string, { legacyPath: string; note: string }>();
for (const entry of LEGACY_URL_MAP) {
  if (entry.action === '410 Gone') {
    GONE_410_MAP.set(normalizeRoutePath(entry.legacyPath), {
      legacyPath: entry.legacyPath,
      note: entry.note,
    });
  }
}

// 13 Canonical 301 Redirects from legacy-url-map-canonical.json + 2 news redirects from legacy-news-slugs.json
const REDIRECT_301_MAP = new Map<string, { location: string; legacyPath: string }>();
for (const entry of LEGACY_URL_MAP) {
  if (entry.action === '301 Redirect') {
    const normLegacy = normalizeRoutePath(entry.legacyPath);
    const normCanon = normalizeRoutePath(entry.canonicalPath);
    // Avoid self-redirect loop on /apply/ -> /apply/ by targeting the canonical application portal screen
    const location = normLegacy === normCanon ? '/?view=portal&screen=A05' : entry.canonicalPath;
    REDIRECT_301_MAP.set(normLegacy, { location, legacyPath: entry.legacyPath });
  }
}
for (const redir of LEGACY_NEWS_REDIRECTS) {
  const norm = normalizeRoutePath(redir.legacyPath);
  REDIRECT_301_MAP.set(norm, { location: redir.to, legacyPath: redir.legacyPath });
  REDIRECT_301_MAP.set(`/news${norm}`, { location: redir.to, legacyPath: redir.legacyPath });
}

interface StaticSectionSpec {
  page: string;
  tab?: string;
  heading: string;
  description: string;
  paragraphs: string[];
}

const STATIC_SECTIONS: Record<string, StaticSectionSpec> = {
  '/': {
    page: 'home',
    heading: 'ALFA University College — A Leader For All',
    description: `${INSTITUTION_PROFILE.legalName} (${INSTITUTION_PROFILE.address}) — ${PROGRAMMES.length} academic programmes across ${SCHOOLS.length} specialist schools.`,
    paragraphs: [INSTITUTION_PROFILE.vision, INSTITUTION_PROFILE.mission],
  },
  '/programmes': {
    page: 'programmes',
    heading: `Academic Programmes (${PROGRAMMES.length} Programmes)`,
    description: `Explore all ${PROGRAMMES.length} Foundation, Certificate, Diploma, Bachelor's, Master's, and PhD programmes across ${SCHOOLS.length} specialist schools at ALFA University College.`,
    paragraphs: PROGRAMMES.slice(0, 8).map((p) => `${p.title} (${p.level}, ${p.duration})`),
  },
  '/schools': {
    page: 'schools',
    heading: `${SCHOOLS.length} Specialist Schools`,
    description: 'Academic schools at ALFA University College in USJ 1, Subang Jaya.',
    paragraphs: SCHOOLS.map((s) => `${s.name} — ${s.summary}`),
  },
  '/news': {
    page: 'news',
    heading: `Campus News & Institutional Dispatches (${NEWS_ARTICLES.length} Articles)`,
    description: `Official institutional news archive of ALFA University College (${NEWS_ARTICLES.length} articles).`,
    paragraphs: NEWS_ARTICLES.slice(0, 6).map((a) => `${a.date} — ${a.title}`),
  },
  '/admissions': {
    page: 'admissions',
    heading: 'Admissions & Application Pathways',
    description: 'Local Malaysian, International (EMGS), English proficiency, and APEL admissions pathways at ALFA University College.',
    paragraphs: [
      'Apply online for Foundation, Certificate, Diploma, Bachelor, Master, and PhD intakes at USJ 1, Subang Jaya.',
    ],
  },
  '/apply-now': {
    page: 'admissions',
    heading: 'Apply Now — ALFA University College Admissions',
    description: 'Submit your online application to ALFA University College in Subang Jaya, Malaysia.',
    paragraphs: [
      'Start your application for Malaysian or International student admission across 62 programmes and 8 specialist schools.',
    ],
  },
  '/admissions/local': {
    page: 'admissions',
    tab: 'local',
    heading: 'Malaysian Student Admissions',
    description: 'Entry routes for Malaysian applicants via SPM, STPM, UEC, Foundation, Matriculation, and APEL.',
    paragraphs: [
      'Malaysian applicants can apply with SPM, STPM, UEC, Diploma, or APEL qualifications, with PTPTN and institutional scholarship options.',
    ],
  },
  '/malaysian-students': {
    page: 'admissions',
    tab: 'local',
    heading: 'Malaysian Student Admissions',
    description: 'Entry routes for Malaysian applicants via SPM, STPM, UEC, Foundation, Matriculation, and APEL.',
    paragraphs: [
      'Malaysian applicants can apply with SPM, STPM, UEC, Diploma, or APEL qualifications, with PTPTN and institutional scholarship options.',
    ],
  },
  '/admissions/international': {
    page: 'admissions',
    tab: 'international',
    heading: 'International Student Admissions & EMGS Visa Guide',
    description: 'International admissions, EMGS eVAL processing, and Student Pass guidance for applicants from over 40 countries.',
    paragraphs: [
      'ALFA University College welcomes international students with full EMGS Visa Approval Letter (eVAL) support and USJ 1 campus orientation.',
    ],
  },
  '/international-students': {
    page: 'admissions',
    tab: 'international',
    heading: 'International Student Admissions & EMGS Visa Guide',
    description: 'International admissions, EMGS eVAL processing, and Student Pass guidance for applicants from over 40 countries.',
    paragraphs: [
      'ALFA University College welcomes international students with full EMGS Visa Approval Letter (eVAL) support and USJ 1 campus orientation.',
    ],
  },
  '/admissions/english-requirements': {
    page: 'admissions',
    tab: 'english',
    heading: 'English Language Requirements (IELTS, MUET & PILC)',
    description: 'Approved English language proficiency benchmarks and PILC pathway equivalents.',
    paragraphs: [
      'Applicants may satisfy English entry standards through IELTS, MUET, TOEFL, PTE, or ALFA PILC intensive placement.',
    ],
  },
  '/admissions/apel': {
    page: 'admissions',
    tab: 'apel',
    heading: 'APEL (A) & APEL (C) Adult Learner Pathways',
    description: 'Accreditation of Prior Experiential Learning pathways for working adults.',
    paragraphs: [
      'Working adults may apply via MQA APEL (A) for entry and APEL (C) for credit transfer into Diploma, Bachelor, and Master programmes.',
    ],
  },
  '/fees': {
    page: 'fees',
    heading: 'Tuition Fees, Scholarships & Payment Methods',
    description: 'Transparent RM and USD tuition fee schedules, scholarships, and Billplz hosted payment guidance.',
    paragraphs: [
      'Review annual tuition schedules in RM and USD alongside merit scholarships, bursaries, and PTPTN financial assistance.',
    ],
  },
  '/fees/scholarships': {
    page: 'fees',
    tab: 'scholarships',
    heading: 'Financial Assistance & Scholarships',
    description: 'Merit scholarships, community bursaries, PTPTN loans, and study support schemes at ALFA University College.',
    paragraphs: [
      'ALFA University College offers merit-based scholarships, need-based bursaries, and financial assistance pathways for eligible Malaysian and international students.',
    ],
  },
  '/financial-assistance': {
    page: 'fees',
    tab: 'scholarships',
    heading: 'Financial Assistance & Scholarships',
    description: 'Merit scholarships, community bursaries, PTPTN loans, and study support schemes at ALFA University College.',
    paragraphs: [
      'ALFA University College offers merit-based scholarships, need-based bursaries, and financial assistance pathways for eligible Malaysian and international students.',
    ],
  },
  '/fees/payment': {
    page: 'fees',
    tab: 'payment',
    heading: 'Fee Payment Methods & Billplz Checkout',
    description: 'Official fee payment channels and Billplz hosted checkout instructions.',
    paragraphs: [
      'All tuition and registration deposits are reconciled through official institutional bank channels and Billplz hosted checkout.',
    ],
  },
  '/fees/payment-methods': {
    page: 'fees',
    tab: 'payment',
    heading: 'Fee Payment Methods & Billplz Checkout',
    description: 'Official fee payment channels and Billplz hosted checkout instructions.',
    paragraphs: [
      'All tuition and registration deposits are reconciled through official institutional bank channels and Billplz hosted checkout.',
    ],
  },
  '/fees/refund-policy': {
    page: 'fees',
    tab: 'refund',
    heading: 'Student Fee Refund Policy',
    description: 'Public student fee refund policy and statutory withdrawal schedule.',
    paragraphs: [
      'Refund requests are processed in accordance with Malaysian private higher education regulations and Offer Letter terms.',
    ],
  },
  '/research': {
    page: 'research',
    heading: 'Research Management Centre (RMC) & Innovation',
    description: 'Applied research, publications, external grants, conferences, and postgraduate supervision at ALFA University College.',
    paragraphs: [
      'The Research Management Centre (RMC) coordinates applied research, institutional journals, external grants, and UN SDG impact initiatives.',
    ],
  },
  '/advancing-knowledge-through-research-innovation': {
    page: 'research',
    heading: 'Advancing Knowledge Through Research & Innovation',
    description: 'Research Management Centre (RMC) initiatives, publications, grants, and postgraduate research at ALFA University College.',
    paragraphs: [
      'The Research Management Centre (RMC) advances applied research across design, healthcare, education, IT, and sustainable Southeast Asian communities.',
    ],
  },
  '/research/publications': {
    page: 'research',
    heading: 'Articles, Journals & Research Publications',
    description: 'Peer-reviewed articles, institutional journals, and open educational publications from ALFA University College.',
    paragraphs: [
      'Browse peer-reviewed faculty and postgraduate publications curated by the Research Management Centre (RMC).',
    ],
  },
  '/articles-and-journals': {
    page: 'research',
    heading: 'Articles, Journals & Research Publications',
    description: 'Peer-reviewed articles, institutional journals, and open educational publications from ALFA University College.',
    paragraphs: [
      'Browse peer-reviewed faculty and postgraduate publications curated by the Research Management Centre (RMC).',
    ],
  },
  '/research/grants': {
    page: 'research',
    heading: 'External Research Grants',
    description: 'External and industry-funded research grants administered by ALFA University College RMC.',
    paragraphs: [
      'Information on internal seed funding, industry Work-Based Learning research grants, and external grant ethics governance.',
    ],
  },
  '/external-research-grants': {
    page: 'research',
    heading: 'External Research Grants',
    description: 'External and industry-funded research grants administered by ALFA University College RMC.',
    paragraphs: [
      'Information on internal seed funding, industry Work-Based Learning research grants, and external grant ethics governance.',
    ],
  },
  '/research/conferences': {
    page: 'research',
    heading: 'Academic Conferences & Colloquia',
    description: 'National and international conferences, symposiums, and colloquia hosted or co-organized by ALFA University College.',
    paragraphs: [
      'Explore annual academic conferences, design colloquia, and international university research partnerships.',
    ],
  },
  '/conferences': {
    page: 'research',
    heading: 'Academic Conferences & Colloquia',
    description: 'National and international conferences, symposiums, and colloquia hosted or co-organized by ALFA University College.',
    paragraphs: [
      'Explore annual academic conferences, design colloquia, and international university research partnerships.',
    ],
  },
  '/research/supervisors': {
    page: 'research',
    heading: 'Postgraduate Research Supervisors',
    description: 'Directory of Master and PhD research supervisors across ALFA University College schools.',
    paragraphs: [
      'Connect with qualified postgraduate supervisors for Master by Research and PhD programmes in Management, IT, Education, and Design.',
    ],
  },
  '/supervisors': {
    page: 'research',
    heading: 'Postgraduate Research Supervisors',
    description: 'Directory of Master and PhD research supervisors across ALFA University College schools.',
    paragraphs: [
      'Connect with qualified postgraduate supervisors for Master by Research and PhD programmes in Management, IT, Education, and Design.',
    ],
  },
  '/research/events': {
    page: 'research',
    heading: 'Research Seminars & Webinars',
    description: 'Academic seminars, webinars, and public lectures hosted by ALFA University College.',
    paragraphs: [
      'Upcoming and archived research seminars, academic webinars, and industry guest talks.',
    ],
  },
  '/campus-life': {
    page: 'campus-life',
    heading: 'Life at ALFA — USJ 1 Subang Jaya Campus',
    description: 'Campus facilities, studios, laboratories, student clubs, and accommodation near USJ 7 LRT/BRT in Subang Jaya.',
    paragraphs: [
      `Located at ${INSTITUTION_PROFILE.address}, accessible via ${INSTITUTION_PROFILE.transit}.`,
    ],
  },
  '/life-at-alfa': {
    page: 'campus-life',
    heading: 'Life at ALFA — USJ 1 Subang Jaya Campus',
    description: 'Campus facilities, studios, laboratories, student clubs, and accommodation near USJ 7 LRT/BRT in Subang Jaya.',
    paragraphs: [
      `Located at ${INSTITUTION_PROFILE.address}, accessible via ${INSTITUTION_PROFILE.transit}.`,
    ],
  },
  '/study/language-centre': {
    page: 'language-centre',
    heading: 'Professional & Intensive Language Centre (PILC)',
    description: 'Intensive English programmes, placement testing, and academic language readiness at ALFA PILC.',
    paragraphs: [
      'PILC equips local and international students with academic English fluency for Diploma, Bachelor, and Postgraduate studies.',
    ],
  },
  '/language-centre': {
    page: 'language-centre',
    heading: 'Professional & Intensive Language Centre (PILC)',
    description: 'Intensive English programmes, placement testing, and academic language readiness at ALFA PILC.',
    paragraphs: [
      'PILC equips local and international students with academic English fluency for Diploma, Bachelor, and Postgraduate studies.',
    ],
  },
  '/pilc-language-center': {
    page: 'language-centre',
    heading: 'Professional & Intensive Language Centre (PILC)',
    description: 'Intensive English programmes, placement testing, and academic language readiness at ALFA PILC.',
    paragraphs: [
      'PILC equips local and international students with academic English fluency for Diploma, Bachelor, and Postgraduate studies.',
    ],
  },
  '/about': {
    page: 'about',
    heading: 'About ALFA University College',
    description: `${INSTITUTION_PROFILE.legalName} — ${INSTITUTION_PROFILE.motto}. ${INSTITUTION_PROFILE.iptsRef}.`,
    paragraphs: [INSTITUTION_PROFILE.vision, INSTITUTION_PROFILE.mission],
  },
  '/about-alfa': {
    page: 'about',
    heading: 'About ALFA University College',
    description: `${INSTITUTION_PROFILE.legalName} — ${INSTITUTION_PROFILE.motto}. ${INSTITUTION_PROFILE.iptsRef}.`,
    paragraphs: [INSTITUTION_PROFILE.vision, INSTITUTION_PROFILE.mission],
  },
  '/about/leadership': {
    page: 'about',
    tab: 'leadership',
    heading: 'Leadership & Governance — ALFA University College',
    description: 'Board of Governors, Executive Management, and academic governance at ALFA University College.',
    paragraphs: [
      'Meet the institutional leadership guiding academic quality, MQA compliance, and strategic partnerships at ALFA University College.',
    ],
  },
  '/leadership-governance': {
    page: 'about',
    tab: 'leadership',
    heading: 'Leadership & Governance — ALFA University College',
    description: 'Board of Governors, Executive Management, and academic governance at ALFA University College.',
    paragraphs: [
      'Meet the institutional leadership guiding academic quality, MQA compliance, and strategic partnerships at ALFA University College.',
    ],
  },
  '/about/organisation': {
    page: 'about',
    tab: 'organisation',
    heading: 'Organisational Structure — ALFA University College',
    description: 'Academic and administrative organisational chart of ALFA University College.',
    paragraphs: [
      'Institutional governance across Academic Affairs, Student Affairs, Quality Assurance, Research Management, and 8 specialist schools.',
    ],
  },
  '/organizational-chart': {
    page: 'about',
    tab: 'organisation',
    heading: 'Organisational Structure — ALFA University College',
    description: 'Academic and administrative organisational chart of ALFA University College.',
    paragraphs: [
      'Institutional governance across Academic Affairs, Student Affairs, Quality Assurance, Research Management, and 8 specialist schools.',
    ],
  },
  '/about/careers': {
    page: 'about',
    tab: 'careers',
    heading: 'Careers at ALFA University College',
    description: 'Academic faculty and professional staff career opportunities in Subang Jaya, Malaysia.',
    paragraphs: [
      'Join ALFA University College as a lecturer, researcher, studio practitioner, or administrative specialist in USJ 1, Subang Jaya.',
    ],
  },
  '/career': {
    page: 'about',
    tab: 'careers',
    heading: 'Careers at ALFA University College',
    description: 'Academic faculty and professional staff career opportunities in Subang Jaya, Malaysia.',
    paragraphs: [
      'Join ALFA University College as a lecturer, researcher, studio practitioner, or administrative specialist in USJ 1, Subang Jaya.',
    ],
  },
  '/about/policies': {
    page: 'about',
    tab: 'policies',
    heading: 'Institutional Policies & Academic Governance',
    description: 'Public academic, student welfare, non-discrimination, and lifelong learning policies of ALFA University College.',
    paragraphs: [
      'Public academic and student policies published by the Office of the Registrar and Quality Assurance Unit.',
    ],
  },
  '/policies': {
    page: 'about',
    tab: 'policies',
    heading: 'Institutional Policies & Academic Governance',
    description: 'Public academic, student welfare, non-discrimination, and lifelong learning policies of ALFA University College.',
    paragraphs: [
      'Public academic and student policies published by the Office of the Registrar and Quality Assurance Unit.',
    ],
  },
  '/about/policies/lifelong-learning': {
    page: 'about',
    tab: 'policies',
    heading: 'Lifelong Learning Access Policy',
    description: 'ALFA University College policy supporting open educational access and lifelong learning regardless of background.',
    paragraphs: [
      'ALFA University College ensures inclusive access to public lectures, community workshops, APEL pathways, and continuing education.',
    ],
  },
  '/lifelong-learning-access-policy': {
    page: 'about',
    tab: 'policies',
    heading: 'Lifelong Learning Access Policy',
    description: 'ALFA University College policy supporting open educational access and lifelong learning regardless of background.',
    paragraphs: [
      'ALFA University College ensures inclusive access to public lectures, community workshops, APEL pathways, and continuing education.',
    ],
  },
  '/about/policies/forms': {
    page: 'about',
    tab: 'policies',
    heading: 'Academic Forms & Public Templates',
    description: 'Official student and academic policy forms published by ALFA University College.',
    paragraphs: [
      'Access institutional academic forms, policy templates, and Registrar documentation.',
    ],
  },
  '/about/partners': {
    page: 'about',
    tab: 'partners',
    heading: 'University & Industry Partners',
    description: 'Local and international university affiliations and industry Work-Based Learning partners of ALFA University College.',
    paragraphs: [
      'ALFA University College collaborates with international partner universities and Malaysian industry leaders for research, mobility, and WBL placements.',
    ],
  },
  '/university-partners': {
    page: 'about',
    tab: 'partners',
    heading: 'University & Industry Partners',
    description: 'Local and international university affiliations and industry Work-Based Learning partners of ALFA University College.',
    paragraphs: [
      'ALFA University College collaborates with international partner universities and Malaysian industry leaders for research, mobility, and WBL placements.',
    ],
  },
  '/about/sustainability': {
    page: 'about',
    tab: 'sustainability',
    heading: 'Sustainable Development Goals (UN SDGs) at ALFA',
    description: 'ALFA University College institutional progress across the 17 United Nations Sustainable Development Goals.',
    paragraphs: [
      'Guided by UN SDG 4 (Quality Education), SDG 5 (Gender Equality), SDG 1 (No Poverty), and SDG 17 (Partnerships for the Goals).',
    ],
  },
  '/sustainable-development-goals': {
    page: 'about',
    tab: 'sustainability',
    heading: 'Sustainable Development Goals (UN SDGs) at ALFA',
    description: 'ALFA University College institutional progress across the 17 United Nations Sustainable Development Goals.',
    paragraphs: [
      'Guided by UN SDG 4 (Quality Education), SDG 5 (Gender Equality), SDG 1 (No Poverty), and SDG 17 (Partnerships for the Goals).',
    ],
  },
  '/contact': {
    page: 'contact',
    heading: 'Contact ALFA University College — USJ 1 Subang Jaya',
    description: `${INSTITUTION_PROFILE.address} · Tel: ${INSTITUTION_PROFILE.tel} · Email: ${INSTITUTION_PROFILE.email}`,
    paragraphs: [
      `Address: ${INSTITUTION_PROFILE.address}`,
      `Telephone: ${INSTITUTION_PROFILE.tel} · Fax: ${INSTITUTION_PROFILE.fax} · Email: ${INSTITUTION_PROFILE.email}`,
    ],
  },
  '/contact-us': {
    page: 'contact',
    heading: 'Contact ALFA University College — USJ 1 Subang Jaya',
    description: `${INSTITUTION_PROFILE.address} · Tel: ${INSTITUTION_PROFILE.tel} · Email: ${INSTITUTION_PROFILE.email}`,
    paragraphs: [
      `Address: ${INSTITUTION_PROFILE.address}`,
      `Telephone: ${INSTITUTION_PROFILE.tel} · Fax: ${INSTITUTION_PROFILE.fax} · Email: ${INSTITUTION_PROFILE.email}`,
    ],
  },
  '/agents': {
    page: 'agents',
    heading: 'Become an Authorised Education Agent',
    description: 'Official referral partner registration and international admissions support at ALFA University College.',
    paragraphs: [
      'Authorised education representatives support international applicants through verified documentation and EMGS submissions.',
    ],
  },
  '/privacy-notice': {
    page: 'privacy',
    heading: 'PDPA 2010 Personal Data Protection Notice',
    description: 'ALFA University College Personal Data Protection Act 2010 notice and cookie-free analytics declaration.',
    paragraphs: [
      'ALFA University College processes personal data strictly in compliance with the Personal Data Protection Act 2010 (Act 709) of Malaysia.',
    ],
  },
  '/accessibility': {
    page: 'accessibility',
    heading: 'WCAG 2.2 AA Accessibility Statement',
    description: 'Accessibility commitments and mobile design standards across AUC One.',
    paragraphs: [
      'AUC One is engineered to meet WCAG 2.2 Level AA contrast, keyboard navigation, and mobile touch-target standards.',
    ],
  },
  '/design-system': {
    page: 'design-system',
    heading: 'AUC One Design System Reference',
    description: 'Semantic colour tokens, typography scale, density controls, component library, and interactive institutional patterns across Light and Dark themes.',
    paragraphs: [
      'Complete reference for ALFA University College foundations, components, institutional patterns, and live theme/density tokens.',
    ],
  },
  '/foundations': {
    page: 'design-system',
    heading: 'AUC One Design System Reference',
    description: 'Semantic colour tokens, typography scale, density controls, component library, and interactive institutional patterns across Light and Dark themes.',
    paragraphs: [
      'Complete reference for ALFA University College foundations, components, institutional patterns, and live theme/density tokens.',
    ],
  },
  '/legacy-map': {
    page: 'legacy-map',
    heading: `Complete ${LEGACY_URL_MAP.length} Legacy URL Map`,
    description: 'Full canonical migration audit of all 212 alfa.edu.my legacy URLs.',
    paragraphs: [
      'Every legacy URL is explicitly mapped to a 200 canonical page, 301 redirect, or 410 Gone status.',
    ],
  },
};

function makeArticlePayload(article: NewsArticle): ResolvedPagePayload {
  return {
    status: 200,
    page: 'article',
    slug: article.slug,
    title: `${article.title} — ALFA University College`,
    heading: article.title,
    description: article.excerpt || article.title,
    metaLine: [article.category, article.date, article.author].filter(Boolean).join(' · '),
    paragraphs: article.body.slice(0, 6),
  };
}

function makeProgrammePayload(prog: Programme): ResolvedPagePayload {
  return {
    status: 200,
    page: 'programme',
    slug: prog.slug,
    title: `${prog.title} — ALFA University College`,
    heading: prog.title,
    description: `${prog.title} (${prog.level}, ${prog.duration}) at ALFA University College, Subang Jaya. MQA: ${prog.mqaCode ?? 'To be confirmed'}.`,
    metaLine: `${prog.level} · ${prog.duration} · MQA ${prog.mqaCode ?? 'To be confirmed'}`,
    paragraphs: [
      `Study Modes: ${prog.modes.join(', ')}`,
      `Intakes: ${prog.intakes.join(', ')}`,
      `Entry Requirements: ${prog.entryRoutes.join(' ')}`,
      `Career Pathways: ${prog.careers.join(', ')}`,
    ],
  };
}

function makeSchoolPayload(school: School): ResolvedPagePayload {
  return {
    status: 200,
    page: 'school',
    slug: school.slug,
    title: `${school.name} — ALFA University College`,
    heading: school.name,
    description: school.summary,
    metaLine: `${school.dean} · ${school.deanRole}`,
    paragraphs: [school.summary, `Facilities: ${school.facilities.join(', ')}`],
  };
}

export function resolvePublicRoute(rawPath: string): RouteResolution {
  const norm = normalizeRoutePath(rawPath);

  // 1. 410 Gone (5 retired legacy WordPress URLs)
  const gone = GONE_410_MAP.get(norm);
  if (gone) {
    return { status: 410, legacyPath: gone.legacyPath, note: gone.note };
  }

  // 2. 301 Redirects (13 canonical merges + 2 legacy news redirects)
  const redir = REDIRECT_301_MAP.get(norm);
  if (redir) {
    return { status: 301, location: redir.location, legacyPath: redir.legacyPath };
  }

  // 3. Explicit static/canonical/legacy section paths
  const section = STATIC_SECTIONS[norm];
  if (section) {
    return {
      status: 200,
      page: section.page,
      tab: section.tab,
      title: `${section.heading} — ALFA University College`,
      heading: section.heading,
      description: section.description,
      paragraphs: section.paragraphs,
    };
  }

  // 4. Clean /news/<slug>
  if (norm.startsWith('/news/')) {
    const slug = norm.slice('/news/'.length);
    const article = NEWS_BY_SLUG.get(slug);
    if (article) return makeArticlePayload(article);
  }

  // 5. Clean /programme/<slug> or /programmes/<slug>
  if (norm.startsWith('/programme/') || norm.startsWith('/programmes/')) {
    const slug = norm.replace(/^\/programmes?\//, '');
    const prog = PROGRAMME_BY_SLUG.get(slug);
    if (prog) return makeProgrammePayload(prog);
    const archiveProg = NEWS_BY_SLUG.get(slug);
    if (archiveProg) return makeArticlePayload(archiveProg);
  }

  // 6. Clean /school/<slug> or /schools/<slug>
  if (norm.startsWith('/school/') || norm.startsWith('/schools/')) {
    const rawSlug = norm.replace(/^\/schools?\//, '');
    const resolvedSlug = SCHOOL_SLUG_ALIASES[rawSlug] ?? rawSlug;
    const school = SCHOOL_BY_SLUG.get(resolvedSlug);
    if (school) return makeSchoolPayload(school);
  }

  // 7. Legacy root-level paths from alfa.edu.my (/<slug>/)
  const rootSlug = norm.slice(1);
  if (rootSlug && !rootSlug.includes('/')) {
    const schoolAlias = SCHOOL_SLUG_ALIASES[rootSlug];
    if (schoolAlias) {
      const school = SCHOOL_BY_SLUG.get(schoolAlias);
      if (school) return makeSchoolPayload(school);
    }

    const prog = PROGRAMME_BY_SLUG.get(rootSlug);
    if (prog) return makeProgrammePayload(prog);

    const article = NEWS_BY_SLUG.get(rootSlug);
    if (article) return makeArticlePayload(article);
  }

  return { status: 404, path: rawPath };
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderRouteHtmlIntoTemplate(templateHtml: string, resolved: ResolvedPagePayload): string {
  const safeTitle = escapeHtml(resolved.title);
  const safeDesc = escapeHtml(resolved.description);
  const safeHeading = escapeHtml(resolved.heading);
  const safeMeta = resolved.metaLine ? `<p>${escapeHtml(resolved.metaLine)}</p>` : '';
  const bodyHtml = resolved.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n        ');

  let html = templateHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta name="description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
    `<meta property="og:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta property="og:description" content="${safeDesc}" />`
  );

  const ssrSnippet = `<div id="root"><main data-ssr-page="${escapeHtml(resolved.page)}"><h1>${safeHeading}</h1>${safeMeta}${bodyHtml}</main></div>`;
  html = html.replace('<div id="root"></div>', ssrSnippet);
  return html;
}

export function renderGoneHtml(gone: ResolvedGonePayload): string {
  const safePath = escapeHtml(gone.legacyPath);
  const safeNote = escapeHtml(gone.note);
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>410 Gone — ALFA University College</title>
  </head>
  <body>
    <main>
      <h1>410 Gone</h1>
      <p>The legacy URL <code>${safePath}</code> has been permanently retired (${safeNote}).</p>
      <p><a href="/">Return to ALFA University College</a></p>
    </main>
  </body>
</html>`;
}
