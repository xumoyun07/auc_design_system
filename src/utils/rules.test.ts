import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  canTransitionApplicationStatus,
  canAcceptOffer,
  canAdvanceToEval,
  validateModuleRegistration,
  evaluateAttendanceStanding,
  canStudentViewResult,
  getNextResultStage,
  containsProhibitedKeys,
} from './rules';
import {
  SCHOOLS,
  PROGRAMMES,
  NEWS_ARTICLES,
  LEGACY_MAP_NEWS_ARTICLES,
  LEGACY_URL_MAP,
} from '../data/programmes';
import legacyUrlMapCanonical from '../data/legacy-url-map-canonical.json';
import legacyNewsSlugsData from '../data/legacy-news-slugs.json';
import {
  ROLES,
  MODULES_22,
  CORE_JOURNEYS_12,
  ALL_SCREENS_134,
  REGISTRAR_200_STUDENTS,
  INITIAL_APPLICATIONS,
} from '../data/platformData';
import { computeDeterministicSemanticMatch, semanticMatchProgrammes } from '../server/gemini';
import { normalizeRoutePath, resolvePublicRoute } from './routes';
import { pickLocale, splitLocalePath, stripLocaleFromUrl, withLocale } from './locale';
import { buildPublicPath, resolveClientPathname } from './clientRoute';
import { toNewsArticle, type PublicNewsRow } from './newsMap';
import { toProgramme, toPublicProgramme, toSchool, type ProgrammeRow, type SchoolRow } from './catalogMap';
import { paginate } from './pagination';
import { HOME_NEWS_PREVIEW, NEWS_TOTAL_COUNT } from '../data/homeNewsPreview';

test('public programme projection removes tuition, deposit and fee fields', () => {
  const publicProgramme = toPublicProgramme(PROGRAMMES[0]);
  assert.equal('feeMyrPerYear' in publicProgramme, false);
  assert.equal('feeUsdPerYear' in publicProgramme, false);
  assert.equal('depositMyr' in publicProgramme, false);
  assert.equal(publicProgramme.slug, PROGRAMMES[0].slug);
});

test('static public catalogue carries no numeric fee amounts', () => {
  for (const programme of PROGRAMMES) {
    assert.equal(programme.feeMyrPerYear, null, programme.slug + ' MYR fee must not be public');
    assert.equal(programme.feeUsdPerYear, null, programme.slug + ' USD fee must not be public');
    assert.equal(programme.depositMyr, 0, programme.slug + ' deposit must not be public');
  }
});
import {
  auditAllContrastPairs,
  getDefaultDensityForContext,
  getThemeColorForTheme,
  resolveTheme,
} from './theme';

test('application state machine moves strictly forward and locks terminal states', () => {
  assert.equal(canTransitionApplicationStatus('draft', 'submitted'), true);
  assert.equal(canTransitionApplicationStatus('submitted', 'under_review'), true);
  assert.equal(canTransitionApplicationStatus('draft', 'offer_issued'), false);
  assert.equal(canTransitionApplicationStatus('offer_accepted', 'submitted'), false);
  assert.equal(canTransitionApplicationStatus('enrolled', 'withdrawn'), false);
  assert.equal(canTransitionApplicationStatus('rejected', 'under_review'), false);
});

test('expired offers cannot be accepted', () => {
  assert.equal(canAcceptOffer('2027-07-30T23:59:59Z', '2026-12-05T10:00:00Z'), true);
  assert.equal(canAcceptOffer('2026-11-01T23:59:59Z', '2026-12-05T10:00:00Z'), false);
});

test('EMGS eVAL gate requires international applicant, Billplz deposit, and verified documents', () => {
  assert.equal(
    canAdvanceToEval({
      applicantType: 'International',
      depositConfirmedByBillplz: false,
      allRequiredDocumentsVerified: true,
    }).allowed,
    false
  );
  assert.equal(
    canAdvanceToEval({
      applicantType: 'International',
      depositConfirmedByBillplz: true,
      allRequiredDocumentsVerified: false,
    }).allowed,
    false
  );
  assert.equal(
    canAdvanceToEval({
      applicantType: 'International',
      depositConfirmedByBillplz: true,
      allRequiredDocumentsVerified: true,
    }).allowed,
    true
  );
  assert.equal(
    canAdvanceToEval({
      applicantType: 'Malaysian',
      depositConfirmedByBillplz: true,
      allRequiredDocumentsVerified: true,
    }).allowed,
    false
  );
});

test('module registration enforces window, prerequisites, timetable clash, credit limit, and registrar override', () => {
  const target = { code: 'SWE302', credits: 4, prerequisites: ['SWE201'], slotKey: 'TUE-1000' };
  const current = [{ code: 'MPU312', credits: 3, prerequisites: [], slotKey: 'MON-0900' }];

  // Missing prerequisite
  const missingPrereq = validateModuleRegistration({
    windowOpen: true,
    completedModuleCodes: [],
    currentModules: current,
    targetModule: target,
    maxCredits: 18,
  });
  assert.equal(missingPrereq.allowed, false);
  assert.ok(missingPrereq.errors.some((e) => e.includes('SWE201')));

  // Timetable clash
  const clashRes = validateModuleRegistration({
    windowOpen: true,
    completedModuleCodes: ['SWE201'],
    currentModules: [{ code: 'VCD101', credits: 3, prerequisites: [], slotKey: 'TUE-1000' }],
    targetModule: target,
    maxCredits: 18,
  });
  assert.equal(clashRes.allowed, false);
  assert.ok(clashRes.errors.some((e) => e.includes('Timetable clash')));

  // Valid registration
  const ok = validateModuleRegistration({
    windowOpen: true,
    completedModuleCodes: ['SWE201'],
    currentModules: current,
    targetModule: target,
    maxCredits: 18,
  });
  assert.equal(ok.allowed, true);

  // Registrar override
  const overridden = validateModuleRegistration({
    windowOpen: false,
    completedModuleCodes: [],
    currentModules: current,
    targetModule: target,
    maxCredits: 4,
    registrarOverrideReason: 'Approved by Dean for final-semester credit completion',
  });
  assert.equal(overridden.allowed, true);
});

test('attendance evaluation flags students below threshold', () => {
  const good = evaluateAttendanceStanding(9, 10, 80);
  assert.equal(good.percentage, 90);
  assert.equal(good.alertRequired, false);

  const atRisk = evaluateAttendanceStanding(7, 10, 80);
  assert.equal(atRisk.percentage, 70);
  assert.equal(atRisk.alertRequired, true);
  assert.equal(atRisk.standing, 'At Risk');

  const barred = evaluateAttendanceStanding(6, 10, 80);
  assert.equal(barred.standing, 'Barred Review');
});

test('results lifecycle prevents students from seeing unreleased marks', () => {
  assert.equal(canStudentViewResult('entered'), false);
  assert.equal(canStudentViewResult('moderated'), false);
  assert.equal(canStudentViewResult('approved'), false);
  assert.equal(canStudentViewResult('released'), true);
  assert.equal(getNextResultStage('entered'), 'moderated');
  assert.equal(getNextResultStage('released'), null);
});

test('brief coverage invariants: 8 schools, 62 programmes, 163 real news articles, 212 legacy URLs, 11 roles, 134 screens, 22 modules, 12 journeys, 200 registrar rows', () => {
  assert.equal(SCHOOLS.length, 8);
  assert.equal(PROGRAMMES.length, 62);
  assert.equal(NEWS_ARTICLES.length, 163);
  assert.equal(LEGACY_URL_MAP.length, 212);
  assert.equal(ROLES.length, 11);
  assert.equal(MODULES_22.length, 22);
  assert.equal(CORE_JOURNEYS_12.length, 12);
  assert.equal(ALL_SCREENS_134.length, 134);
  assert.equal(REGISTRAR_200_STUDENTS.length, 200);

  const confirmedMqa = PROGRAMMES.filter((p) => p.mqaCode !== null);
  const unconfirmedMqa = PROGRAMMES.filter((p) => p.mqaCode === null);
  assert.equal(confirmedMqa.length, 19);
  assert.equal(unconfirmedMqa.length, 43);
});

test('news archive integrity: zero synthetic titles/slugs, valid sourceSlug & body, exact membership in canonical 104-slug legacy news list', () => {
  const syntheticTitlePattern = /Array\.from|Archive Dispatch|Colloquium —|Applied Research Colloquium —|Industry Work-Based Learning Memorandum —|MQA Programme Quality & ISO Audit Milestone —/i;
  const syntheticSlugPattern = /^archive-dispatch-\d+$/i;
  const slugs = new Set<string>();

  for (let i = 0; i < NEWS_ARTICLES.length; i += 1) {
    const article = NEWS_ARTICLES[i];
    assert.ok(article.sourceSlug && article.sourceSlug.trim().length > 0, `Article ${i} missing sourceSlug`);
    assert.ok(Array.isArray(article.body) && article.body.length > 0, `Article ${article.slug} has empty body`);
    assert.ok(
      article.body.every((p) => typeof p === 'string' && p.trim().length > 0),
      `Article ${article.slug} contains blank paragraph`
    );
    assert.equal(syntheticTitlePattern.test(article.title), false, `Synthetic title detected: ${article.title}`);
    assert.equal(syntheticSlugPattern.test(article.slug), false, `Synthetic slug detected: ${article.slug}`);
    assert.equal(slugs.has(article.slug), false, `Duplicate slug: ${article.slug}`);
    slugs.add(article.slug);

    if (i > 0) {
      assert.ok(
        NEWS_ARTICLES[i - 1].date >= article.date,
        `Articles not sorted descending by date at index ${i}: ${NEWS_ARTICLES[i - 1].date} < ${article.date}`
      );
    }
  }

  // Exact membership in canonical legacy-news-slugs.json (102 page articles, no date slicing)
  const canonicalNewsPageSlugs = new Set(legacyNewsSlugsData.pages.map((p) => p.slug));
  const actualMappedSlugs = new Set(LEGACY_MAP_NEWS_ARTICLES.map((a) => a.sourceSlug));
  assert.equal(LEGACY_MAP_NEWS_ARTICLES.length, 102);
  assert.equal(actualMappedSlugs.size, 102);
  for (const s of canonicalNewsPageSlugs) {
    assert.ok(actualMappedSlugs.has(s), `Canonical legacy news slug missing from LEGACY_MAP_NEWS_ARTICLES: ${s}`);
  }
  for (const s of actualMappedSlugs) {
    assert.ok(canonicalNewsPageSlugs.has(s), `Non-canonical slug found in LEGACY_MAP_NEWS_ARTICLES: ${s}`);
  }
  assert.equal(actualMappedSlugs.has('diploma-in-pharmacy'), false);
  assert.equal(actualMappedSlugs.has('hari-pelajar-bersama-sama-alfa-2021'), true);
});

test('LEGACY_URL_MAP diffs cleanly 1:1 against legacy-url-map-canonical.json: 194 keep_200, 13 merge_301, 5 retire_410, zero missing/invented/duplicate paths', () => {
  const actionLabel: Record<string, string> = {
    '200': '200 Page',
    '301': '301 Redirect',
    '410': '410 Gone',
  };

  assert.equal(LEGACY_URL_MAP.length, 212);
  assert.equal(LEGACY_URL_MAP.length, legacyUrlMapCanonical.entries.length);

  const actualByPath = new Map<string, (typeof LEGACY_URL_MAP)[number]>();
  for (const entry of LEGACY_URL_MAP) {
    assert.equal(actualByPath.has(entry.legacyPath), false, `Duplicate legacyPath in LEGACY_URL_MAP: ${entry.legacyPath}`);
    actualByPath.set(entry.legacyPath, entry);
  }
  assert.equal(actualByPath.size, 212);
  assert.equal(actualByPath.has('/news-events'), false, '/news-events must not exist in LEGACY_URL_MAP');
  assert.equal(actualByPath.has('/news-events/'), false, '/news-events/ must not exist in LEGACY_URL_MAP');

  const canonicalPaths = new Set<string>();
  for (const expected of legacyUrlMapCanonical.entries) {
    canonicalPaths.add(expected.legacyPath);
    const actual = actualByPath.get(expected.legacyPath);
    assert.ok(actual, `Missing canonical legacyPath in LEGACY_URL_MAP: ${expected.legacyPath}`);
    assert.equal(
      actual.action,
      actionLabel[expected.action],
      `Action mismatch for ${expected.legacyPath}: expected ${actionLabel[expected.action]}, got ${actual.action}`
    );
  }

  for (const actualPath of actualByPath.keys()) {
    assert.ok(canonicalPaths.has(actualPath), `Invented legacyPath not in canonical file: ${actualPath}`);
  }

  assert.equal(LEGACY_URL_MAP.filter((e) => e.action === '200 Page').length, 194);
  assert.equal(LEGACY_URL_MAP.filter((e) => e.action === '301 Redirect').length, 13);
  assert.equal(LEGACY_URL_MAP.filter((e) => e.action === '410 Gone').length, 5);
  assert.equal(LEGACY_URL_MAP.filter((e) => e.area === 'News').length, 105);
});

test('clean & legacy route resolution covers all 5 410s, all 13 canonical 301s, both news 301s, and all 194 canonical 200 pages', () => {
  // 5 retired URLs -> 410 Gone
  for (const gonePath of ['/feed/', '/sample-page/', '/single-post/', '/404-page/', '/en/']) {
    const res = resolvePublicRoute(gonePath);
    assert.equal(res.status, 410, `Expected 410 for ${gonePath}, got ${res.status}`);
  }

  // 13 canonical 301 merges (no self-redirects)
  const canonical301s = legacyUrlMapCanonical.entries.filter((e) => e.action === '301');
  assert.equal(canonical301s.length, 13);
  for (const entry of canonical301s) {
    const res = resolvePublicRoute(entry.legacyPath);
    assert.equal(res.status, 301, `Expected 301 for ${entry.legacyPath}, got ${res.status}`);
    if (res.status === 301) {
      assert.notEqual(
        normalizeRoutePath(res.location),
        normalizeRoutePath(entry.legacyPath),
        `Self-redirect loop detected for ${entry.legacyPath}`
      );
    }
  }

  // 2 legacy news redirects from legacy-news-slugs.json
  for (const newsRedir of [
    '/workshop-on-smart-pls/',
    '/阿尔法大学学院-alfa-at-baidu-news/',
    '/%e9%98%bf%E5%B0%94%E6%B3%95%E5%A4%A7%E5%AD%A6%E5%AD%A6%E9%99%A2-alfa-at-baidu-news',
  ]) {
    const res = resolvePublicRoute(newsRedir);
    assert.equal(res.status, 301, `Expected 301 for ${newsRedir}`);
    if (res.status === 301) assert.equal(res.location, '/news/');
  }

  // Every canonical 200 entry (except the 2 news redirects overridden by legacy-news-slugs.json) resolves to 200 with real content
  const newsRedirectSet = new Set(legacyNewsSlugsData.redirects.map((r) => normalizeRoutePath(r.legacyPath)));
  const canonical200s = legacyUrlMapCanonical.entries.filter(
    (e) => e.action === '200' && !newsRedirectSet.has(normalizeRoutePath(e.legacyPath))
  );
  for (const entry of canonical200s) {
    const res = resolvePublicRoute(entry.legacyPath);
    assert.equal(res.status, 200, `Expected 200 for legacy path ${entry.legacyPath}, got ${res.status}`);
    if (res.status === 200) {
      assert.ok(res.heading.trim().length > 0, `Empty heading for ${entry.legacyPath}`);
    }
  }

  // Clean paths return specific page titles (not home page)
  const hariRes = resolvePublicRoute('/news/hari-pelajar-bersama-sama-alfa-2021');
  assert.equal(hariRes.status, 200);
  if (hariRes.status === 200) {
    assert.equal(hariRes.page, 'article');
    assert.ok(hariRes.title.includes('Hari Pelajar Bersama Sama ALFA 2021'));
  }

  const progRes = resolvePublicRoute('/programme/diploma-in-pharmacy');
  assert.equal(progRes.status, 200);
  if (progRes.status === 200) {
    assert.equal(progRes.page, 'programme');
    assert.ok(progRes.title.includes('Diploma in Pharmacy'));
  }

  const schoolRes = resolvePublicRoute('/school/healthcare');
  assert.equal(schoolRes.status, 200);
  if (schoolRes.status === 200) {
    assert.equal(schoolRes.page, 'school');
    assert.ok(schoolRes.title.includes('School of Healthcare'));
  }
});

test('hard rules 1 & 2: zero commission or payment card fields across synthetic records', () => {
  for (const student of REGISTRAR_200_STUDENTS) {
    assert.deepEqual(containsProhibitedKeys(student as unknown as Record<string, unknown>), []);
  }
  for (const app of INITIAL_APPLICATIONS) {
    assert.deepEqual(containsProhibitedKeys(app as unknown as Record<string, unknown>), []);
  }
  // Negative check
  assert.deepEqual(containsProhibitedKeys({ commissionRate: 0.1, cardNumber: '4242' }), [
    'commissionRate',
    'cardNumber',
  ]);
});

test('semantic programme matching works deterministically without requiring external embedding API keys', async () => {
  const candidates = PROGRAMMES.map((p) => ({
    slug: p.slug,
    text: `${p.title} | ${p.level} | ${p.schoolSlug} | ${p.careers.join(', ')}`,
  }));

  const hospitalMatch = computeDeterministicSemanticMatch({
    query: 'working in a hospital clinical dispensary and patient medicine',
    candidates,
  });
  assert.equal(hospitalMatch.length, 8);
  assert.ok(
    hospitalMatch[0].slug.includes('pharmacy') ||
      hospitalMatch[0].slug.includes('healthcare') ||
      hospitalMatch[0].slug.includes('medical'),
    `Expected top match for hospital query to be pharmacy/healthcare/medical, got ${hospitalMatch[0].slug}`
  );

  const asyncMatches = await semanticMatchProgrammes({
    query: 'designing sustainable green buildings and interior spaces',
    candidates,
  });
  assert.equal(asyncMatches.length, 8);
  assert.ok(
    asyncMatches[0].slug.includes('architecture') || asyncMatches[0].slug.includes('interior'),
    `Expected top match for building query to be architecture/interior, got ${asyncMatches[0].slug}`
  );
});

test('design system theme & density invariants: 50/50 contrast pairs pass WCAG 2.1, system theme resolves live, contextual density defaults match roles', () => {
  const results = auditAllContrastPairs();
  assert.equal(results.length, 50);
  const failed = results.filter((r) => !r.pass);
  assert.deepEqual(failed, []);

  assert.equal(resolveTheme('light', true), 'light');
  assert.equal(resolveTheme('dark', false), 'dark');
  assert.equal(resolveTheme('system', true), 'dark');
  assert.equal(resolveTheme('system', false), 'light');

  // Public, Student, and Applicant default to comfortable
  assert.equal(getDefaultDensityForContext({ shell: 'public' }), 'comfortable');
  assert.equal(getDefaultDensityForContext({ shell: 'portal', role: 'applicant', screenId: 'A05' }), 'comfortable');
  assert.equal(getDefaultDensityForContext({ shell: 'portal', role: 'student', screenId: 'S01' }), 'comfortable');

  // Staff tables & Registrar queue default to compact
  assert.equal(getDefaultDensityForContext({ shell: 'portal', role: 'registrar', screenId: 'R02' }), 'compact');
  assert.equal(getDefaultDensityForContext({ shell: 'portal', role: 'admissions', screenId: 'O01' }), 'compact');
  assert.equal(getDefaultDensityForContext({ shell: 'portal', role: 'finance', screenId: 'F01' }), 'compact');
  assert.equal(getDefaultDensityForContext({ shell: 'portal', role: 'hr', screenId: 'H01' }), 'compact');
  assert.equal(getDefaultDensityForContext({ shell: 'portal', role: 'admin', screenId: 'D01' }), 'compact');
});

test('density token guard: zero hardcoded control/cell sizes outside documented A11Y_TOUCH_FLOOR markers', () => {
  const rootDir = process.cwd();
  const componentsDir = path.join(rootDir, 'src', 'components');
  const files = [
    path.join(rootDir, 'src', 'App.tsx'),
    ...fs
      .readdirSync(componentsDir)
      .filter((f) => f.endsWith('.tsx'))
      .map((f) => path.join(componentsDir, f)),
  ];

  const forbidden = /\b(?:min-h-\[(?:36|38|40|42|44|46|48)px\]|h-\[44px\]|py-\[12px\]|px-\[16px\])\b/;
  const violations: string[] = [];

  for (const file of files) {
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      if (!forbidden.test(line)) continue;
      const prevLine = i > 0 ? lines[i - 1] : '';
      const hasDocFloor = line.includes('A11Y_TOUCH_FLOOR') || prevLine.includes('A11Y_TOUCH_FLOOR');
      if (!hasDocFloor) {
        violations.push(`${path.relative(rootDir, file)}:${i + 1}: ${line.trim()}`);
      }
    }
  }

  assert.deepEqual(
    violations,
    [],
    `Found hardcoded control/cell sizes in token-driven components:\n${violations.join('\n')}`
  );
});

test('browser chrome theme-color, design-system route, and split home news preview invariants', () => {
  assert.equal(getThemeColorForTheme('light'), '#FAF9F7');
  assert.equal(getThemeColorForTheme('dark'), '#121110');

  const indexHtml = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('<meta name="color-scheme" content="light dark" />'));
  assert.ok(indexHtml.includes('<meta name="theme-color" content="#FAF9F7" />'));
  assert.ok(indexHtml.includes('#121110'));

  const dsRes = resolvePublicRoute('/design-system');
  assert.equal(dsRes.status, 200);
  if (dsRes.status === 200) assert.equal(dsRes.page, 'design-system');

  const foundRes = resolvePublicRoute('/foundations');
  assert.equal(foundRes.status, 200);
  if (foundRes.status === 200) assert.equal(foundRes.page, 'design-system');

  assert.equal(NEWS_TOTAL_COUNT, NEWS_ARTICLES.length);
  assert.equal(HOME_NEWS_PREVIEW.length, 4);
  for (let i = 0; i < 4; i += 1) {
    assert.equal(HOME_NEWS_PREVIEW[i].slug, NEWS_ARTICLES[i].slug);
    assert.equal(HOME_NEWS_PREVIEW[i].title, NEWS_ARTICLES[i].title);
    assert.equal(HOME_NEWS_PREVIEW[i].date, NEWS_ARTICLES[i].date);
  }

  // Guard: zero static imports of firebase SDK/module in UI shells & zero platformData in DesignSystemView
  const rootDir = process.cwd();
  const staticFirebaseImport = /^\s*import\s+.*['"](?:firebase\/|\.\.?\/lib\/firebase)/m;
  for (const rel of [
    'src/App.tsx',
    'src/components/PlatformPortal.tsx',
    'src/components/WorkspaceAiHub.tsx',
    'src/components/PublicSubpages.tsx',
  ]) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert.ok(
      !staticFirebaseImport.test(src),
      `Static Firebase import found in ${rel}; Firebase must load dynamically on demand only`
    );
  }
  const appSrc = fs.readFileSync(path.join(rootDir, 'src/App.tsx'), 'utf8');
  assert.ok(!appSrc.includes('bootFirebase'), 'App.tsx must not boot Firebase unconditionally on mount');

  const dsSrc = fs.readFileSync(path.join(rootDir, 'src/components/DesignSystemView.tsx'), 'utf8');
  assert.ok(
    !dsSrc.includes('platformData'),
    'DesignSystemView.tsx must not import platformData'
  );
});
test('locale routing: /en and /ms prefixes are split without touching lookalike paths', () => {
  assert.deepEqual(splitLocalePath('/en/programmes'), { lang: 'en', path: '/programmes' });
  assert.deepEqual(splitLocalePath('/ms'), { lang: 'ms', path: '/' });
  assert.deepEqual(splitLocalePath('/ms/'), { lang: 'ms', path: '/' });
  assert.deepEqual(splitLocalePath('/english'), { lang: null, path: '/english' });
  assert.deepEqual(splitLocalePath('/EN/news/hari'), { lang: 'en', path: '/news/hari' });
});

test('locale negotiation prefers cookie, then Accept-Language, then English', () => {
  assert.equal(pickLocale('ms', 'en-US'), 'ms');
  assert.equal(pickLocale(undefined, 'ms-MY,ms;q=0.9,en;q=0.8'), 'ms');
  assert.equal(pickLocale(undefined, 'en-GB,en;q=0.9'), 'en');
  assert.equal(pickLocale(undefined, undefined), 'en');
  assert.equal(pickLocale('en', 'ms-MY'), 'en');
});

test('pagination clamps pages and reports the visible range', () => {
  assert.deepEqual(paginate(0, 1, 10), { page: 1, pageSize: 10, totalPages: 1, start: 0, from: 0, to: 0 });
  assert.deepEqual(paginate(7, 1, 10), { page: 1, pageSize: 10, totalPages: 1, start: 0, from: 1, to: 7 });
  const exact = paginate(10, 1, 10);
  assert.equal(exact.totalPages, 1);
  assert.equal(exact.to, 10);

  const first = paginate(200, 1, 10);
  assert.equal(first.page, 1);
  assert.equal(first.totalPages, 20);
  assert.equal(first.from, 1);
  assert.equal(first.to, 10);

  const middle = paginate(200, 7, 10);
  assert.equal(middle.start, 60);
  assert.equal(middle.from, 61);
  assert.equal(middle.to, 70);

  const overflow = paginate(62, 99, 10);
  assert.equal(overflow.page, 7);
  assert.equal(overflow.from, 61);
  assert.equal(overflow.to, 62);

  const resized = paginate(62, 4, 25);
  assert.equal(resized.totalPages, 3);
  assert.equal(resized.page, 3);
  assert.equal(resized.from, 51);
  assert.equal(resized.to, 62);

  const guarded = paginate(5, 0, 0);
  assert.equal(guarded.pageSize, 1);
  assert.equal(guarded.page, 1);
});
test('catalogue rows map to the programme and school shapes used by templates', () => {
  const programmeRow: ProgrammeRow = {
    slug: 'diploma-in-graphic-design',
    title: 'Diploma in Graphic Design',
    school_slug: 'visual-communication',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus'],
    intakes: ['January'],
    mqa_code: 'A5775',
    fee_myr_per_year: 19800,
    fee_usd_per_year: 3600,
    deposit_myr: 3000,
    english_requirement: 'IELTS 5.0',
    entry_routes: ['SPM'],
    semesters: [{ semester: 'Semester 1', modules: ['Drawing'] }],
    careers: ['Designer'],
    featured: true,
    photo_slot: null,
    photo_caption: 'Caption',
    photo_placeholder: 'Brief',
  };
  const programme = toProgramme(programmeRow);
  assert.equal(programme.slug, 'diploma-in-graphic-design');
  assert.equal(programme.level, 'Diploma');
  assert.deepEqual(programme.modes, ['On Campus']);
  assert.deepEqual(programme.semesters[0].modules, ['Drawing']);
  assert.equal(programme.photoSlot, undefined);
  assert.equal(programme.feeUsdPerYear, 3600);

  const unknownLevel = toProgramme({ ...programmeRow, level: 'Not a level' });
  assert.equal(unknownLevel.level, 'Diploma');

  const schoolRow: SchoolRow = {
    slug: 'healthcare',
    name: 'School of Healthcare',
    name_ms: null,
    summary: 'Summary',
    summary_ms: null,
    short_name: 'Healthcare',
    dean: 'Prof. Dr. Rosnah',
    dean_role: 'Dean',
    hero_photo: null,
    hero_caption: 'Caption',
    hero_alt: 'Alt',
    facilities: ['Pharmacy Lab'],
    faculty: null,
  };
  const school = toSchool(schoolRow);
  assert.equal(school.slug, 'healthcare');
  assert.equal(school.nameMs, 'School of Healthcare');
  assert.equal(school.summaryMs, 'Summary');
  assert.deepEqual(school.facultyMembers, []);
  assert.equal(school.heroPhoto, undefined);
});
test('published news rows map to the template article shape', () => {
  const row: PublicNewsRow = {
    slug: 'example-article',
    source_slug: null,
    source: null,
    category: 'Highlights',
    published_at: '2026-11-08',
    author: null,
    read_time: null,
    image: null,
    image_caption: null,
    image_alt: null,
    title: 'Example article title',
    title_short: null,
    excerpt: 'Example excerpt',
    body: null,
  };
  const article = toNewsArticle(row);
  assert.equal(article.slug, 'example-article');
  assert.equal(article.sourceSlug, 'example-article');
  assert.equal(article.source, 'alfa.edu.my WordPress archive');
  assert.equal(article.title, 'Example article title');
  assert.equal(article.titleShort, undefined);
  assert.equal(article.date, '2026-11-08');
  assert.deepEqual(article.body, []);
  assert.equal(article.imageCaption, '');
  assert.equal(article.imageAlt, '');

  const full = toNewsArticle({
    ...row,
    source_slug: 'source-slug',
    source: 'Source',
    author: 'Author',
    read_time: '6 min read',
    image: '/img.jpg',
    image_caption: 'Caption',
    image_alt: 'Alt',
    title_short: 'Short',
    body: ['p1', 'p2'],
  });
  assert.equal(full.titleShort, 'Short');
  assert.deepEqual(full.body, ['p1', 'p2']);
  assert.equal(full.image, '/img.jpg');
});
test('212-URL legacy map resolves 192/15/5 and survives both locale prefixes', () => {
  // 194 canonical keep pages minus the 2 news slugs that legacy-news-slugs.json merges = 192 live pages,
  // 13 canonical merges + 2 news merges = 15 redirects, 5 retired = 410.
  const newsRedirectSet = new Set(legacyNewsSlugsData.redirects.map((r) => normalizeRoutePath(r.legacyPath)));
  let ok200 = 0;
  let redirect301 = 0;
  let gone410 = 0;
  for (const entry of LEGACY_URL_MAP) {
    const bare = resolvePublicRoute(entry.legacyPath);
    const prefixedEn = resolvePublicRoute(splitLocalePath('/en' + entry.legacyPath).path);
    const prefixedMs = resolvePublicRoute(splitLocalePath('/ms' + entry.legacyPath).path);
    const expected = entry.action === '410 Gone' ? 410 : entry.action === '301 Redirect' ? 301 : (newsRedirectSet.has(normalizeRoutePath(entry.legacyPath)) ? 301 : 200);
    assert.equal(bare.status, expected, 'status mismatch for ' + entry.legacyPath);
    if (bare.status === 200) ok200 += 1;
    else if (bare.status === 301) redirect301 += 1;
    else if (bare.status === 410) gone410 += 1;
    assert.equal(prefixedEn.status, bare.status, 'en prefix changed status for ' + entry.legacyPath);
    assert.equal(prefixedMs.status, bare.status, 'ms prefix changed status for ' + entry.legacyPath);
    if (bare.status === 301) {
      const target = withLocale(bare.location, 'ms');
      assert.ok(target.startsWith('/ms') || target.startsWith('/?'), 'unlocalised redirect target ' + target);
    }
  }
  assert.equal(ok200, 192);
  assert.equal(redirect301, 15);
  assert.equal(gone410, 5);
});
test('clean paths round-trip through the client router', () => {
  assert.equal(buildPublicPath('home'), '/');
  assert.equal(buildPublicPath('programmes'), '/programmes');
  assert.equal(buildPublicPath('programme', 'diploma-in-pharmacy'), '/programme/diploma-in-pharmacy');
  assert.equal(buildPublicPath('school', 'healthcare'), '/school/healthcare');
  assert.equal(buildPublicPath('article', 'hari-pelajar-bersama-sama-alfa-2021'), '/news/hari-pelajar-bersama-sama-alfa-2021');
  assert.equal(buildPublicPath('fees', undefined, 'scholarships'), '/fees/scholarships');
  assert.equal(buildPublicPath('admissions', undefined, 'local'), '/admissions/local');

  const pages: Array<[string, string | undefined, string | undefined, string]> = [
    ['home', undefined, undefined, 'home'],
    ['programmes', undefined, undefined, 'programmes'],
    ['programme', 'diploma-in-pharmacy', undefined, 'programme'],
    ['school', 'healthcare', undefined, 'school'],
    ['article', 'hari-pelajar-bersama-sama-alfa-2021', undefined, 'article'],
    ['fees', undefined, 'scholarships', 'fees'],
    ['admissions', undefined, 'local', 'admissions'],
    ['contact', undefined, undefined, 'contact'],
    ['privacy', undefined, undefined, 'privacy'],
  ];
  for (const [page, slug, tab, expected] of pages) {
    const resolved = resolveClientPathname(buildPublicPath(page, slug, tab));
    assert.equal(resolved.page, expected, 'round-trip failed for ' + page);
  }
});
test('localised paths keep a single prefix and resolve to the same canonical route', () => {
  assert.equal(withLocale('/programmes', 'ms'), '/ms/programmes');
  assert.equal(withLocale('/', 'en'), '/en');
  assert.equal(withLocale('/en/programmes', 'ms'), '/en/programmes');
  assert.equal(withLocale('https://example.com/x', 'en'), 'https://example.com/x');
  assert.equal(stripLocaleFromUrl('/ms/programmes?tab=all'), '/programmes?tab=all');

  const bare = resolvePublicRoute('/programme/diploma-in-pharmacy');
  assert.equal(bare.status, 200);
  if (bare.status === 200) assert.equal(bare.page, 'programme');

  const prefixed = splitLocalePath('/ms/programme/diploma-in-pharmacy');
  const resolved = resolvePublicRoute(prefixed.path);
  assert.equal(resolved.status, 200);
  if (resolved.status === 200) assert.equal(resolved.page, 'programme');
  assert.equal(prefixed.lang, 'ms');
});



