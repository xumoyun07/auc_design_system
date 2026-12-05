import legacyUrlMapCanonical from './legacy-url-map-canonical.json' with { type: 'json' };
import type { LegacyUrlMapping } from './catalog.ts';

const TYPE_TO_AREA: Record<string, string> = {
  'news-article': 'News',
  'news-index': 'News',
  'programme-detail': 'Programmes',
  'programme-index': 'Programmes',
  school: 'Schools',
  admissions: 'Admissions',
  fees: 'Fees',
  research: 'Research',
  'campus-life': 'Campus Life',
  academic: 'Language Centre',
  about: 'About',
  sdg: 'About',
  contact: 'Contact',
  utility: 'Utility',
};

const ACTION_MAP: Record<string, LegacyUrlMapping['action']> = {
  '200': '200 Page',
  '301': '301 Redirect',
  '410': '410 Gone',
};

// Complete 212 Legacy URL Map built verbatim from legacy-url-map-canonical.json
// Counts: 194 keep_200 ('200 Page') + 13 merge_301 ('301 Redirect') + 5 retire_410 ('410 Gone') = 212
export const LEGACY_URL_MAP: LegacyUrlMapping[] = legacyUrlMapCanonical.entries.map((entry) => ({
  legacyPath: entry.legacyPath,
  type: entry.type,
  action: ACTION_MAP[entry.action] ?? '200 Page',
  canonicalPath: entry.canonicalPath,
  targetRoute: entry.canonicalPath,
  area: TYPE_TO_AREA[entry.type] ?? 'Utility',
  note:
    entry.note ||
    (entry.action === '301'
      ? `301 redirect to ${entry.canonicalPath}`
      : `Canonical ${entry.canonicalPath}`),
}));
