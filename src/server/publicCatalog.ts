import { getPool } from '../db/client.ts';
import { toProgramme, toPublicProgramme, toSchool, type ProgrammeRow, type SchoolDetailData, type SchoolRow } from '../utils/catalogMap.ts';
import type { PublicProgramme, School } from '../data/catalog';

const TTL_MS = Number(process.env.AUC_PUBLIC_CACHE_MS ?? 60_000) || 60_000;
const programmeCache = new Map<string, { at: number; data: PublicProgramme }>();
const schoolCache = new Map<string, { at: number; data: SchoolDetailData }>();

const PROGRAMME_FIELDS =
  'p.slug, t.title, s.slug AS school_slug, p.level, p.duration, p.credits, p.modes, p.intakes, ' +
  'p.mqa_code, p.fee_myr_per_year, p.fee_usd_per_year, p.deposit_myr, p.english_requirement, ' +
  'p.entry_routes, p.semesters, p.careers, p.featured, p.photo_slot, p.photo_caption, p.photo_placeholder ';

function disabled(): boolean {
  return process.env.AUC_PUBLIC_CATALOG === 'static';
}

/** One published programme with its school slug and EN translation. */
export async function loadProgrammeDetail(slug: string): Promise<PublicProgramme | null> {
  if (disabled() || !slug) return null;
  const hit = programmeCache.get(slug);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.data;
  try {
    const pool = getPool();
    const result = await pool.query<ProgrammeRow>(
      'SELECT ' + PROGRAMME_FIELDS +
        'FROM programmes p ' +
        'JOIN programme_translations t ON t.programme_id = p.id AND t.locale = $2 ' +
        'JOIN schools s ON s.id = p.school_id ' +
        'WHERE p.published = true AND p.slug = $1 LIMIT 1',
      [slug, 'en']
    );
    const row = result.rows[0];
    if (!row) return null;
    const data = toPublicProgramme(toProgramme(row));
    programmeCache.set(slug, { at: Date.now(), data });
    return data;
  } catch (error) {
    console.warn('[public-catalog] programme fallback:', error instanceof Error ? error.message : error);
    return null;
  }
}

/** One published school with its programmes. */
export async function loadSchoolDetail(slug: string): Promise<SchoolDetailData | null> {
  if (disabled() || !slug) return null;
  const hit = schoolCache.get(slug);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.data;
  try {
    const pool = getPool();
    const schoolResult = await pool.query<SchoolRow>(
      'SELECT s.slug, s.short_name, s.dean, s.dean_role, s.hero_photo, s.hero_caption, s.hero_alt, ' +
        's.facilities, s.faculty, t.name, t.summary, ms.name AS name_ms, ms.summary AS summary_ms ' +
        'FROM schools s ' +
        'JOIN school_translations t ON t.school_id = s.id AND t.locale = $2 ' +
        'LEFT JOIN school_translations ms ON ms.school_id = s.id AND ms.locale = $3 ' +
        'WHERE s.published = true AND s.slug = $1 LIMIT 1',
      [slug, 'en', 'ms']
    );
    const schoolRow = schoolResult.rows[0];
    if (!schoolRow) return null;

    const programmesResult = await pool.query<ProgrammeRow>(
      'SELECT ' + PROGRAMME_FIELDS +
        'FROM programmes p ' +
        'JOIN programme_translations t ON t.programme_id = p.id AND t.locale = $2 ' +
        'JOIN schools s ON s.id = p.school_id ' +
        'WHERE p.published = true AND s.slug = $1 ' +
        'ORDER BY p.level, t.title',
      [slug, 'en']
    );

    const data: SchoolDetailData = {
      school: toSchool(schoolRow),
      programmes: programmesResult.rows.map((row) => toPublicProgramme(toProgramme(row))),
    };
    schoolCache.set(slug, { at: Date.now(), data });
    return data;
  } catch (error) {
    console.warn('[public-catalog] school fallback:', error instanceof Error ? error.message : error);
    return null;
  }
}
export interface CatalogIndexData {
  programmes: PublicProgramme[];
  schools: School[];
}

let indexCache: { at: number; data: CatalogIndexData } | null = null;

const INDEX_PROGRAMME_FIELDS =
  'p.slug, t.title, s.slug AS school_slug, p.level, p.duration, p.credits, p.modes, p.intakes, ' +
  'p.mqa_code, p.fee_myr_per_year, p.fee_usd_per_year, p.deposit_myr, p.english_requirement, ' +
  'p.entry_routes, jsonb_build_array() AS semesters, jsonb_build_array() AS careers, p.featured, p.photo_slot, ' +
  'p.photo_caption, p.photo_placeholder ';

/** Published programmes and schools for the two index pages (no semester bodies). */
export async function loadCatalogIndex(): Promise<CatalogIndexData | null> {
  if (disabled()) return null;
  if (indexCache && Date.now() - indexCache.at < TTL_MS) return indexCache.data;
  try {
    const pool = getPool();
    const [programmesResult, schoolsResult] = await Promise.all([
      pool.query<ProgrammeRow>(
        'SELECT ' + INDEX_PROGRAMME_FIELDS +
          'FROM programmes p ' +
          'JOIN programme_translations t ON t.programme_id = p.id AND t.locale = $1 ' +
          'JOIN schools s ON s.id = p.school_id ' +
          'WHERE p.published = true ORDER BY p.level, t.title',
        ['en']
      ),
      pool.query<SchoolRow>(
        'SELECT s.slug, s.short_name, s.dean, s.dean_role, s.hero_photo, s.hero_caption, s.hero_alt, ' +
          's.facilities, s.faculty, t.name, t.summary, ms.name AS name_ms, ms.summary AS summary_ms ' +
          'FROM schools s ' +
          'JOIN school_translations t ON t.school_id = s.id AND t.locale = $1 ' +
          'LEFT JOIN school_translations ms ON ms.school_id = s.id AND ms.locale = $2 ' +
          'WHERE s.published = true ORDER BY t.name',
        ['en', 'ms']
      ),
    ]);
    if (programmesResult.rows.length === 0 || schoolsResult.rows.length === 0) return null;
    const data: CatalogIndexData = {
      programmes: programmesResult.rows.map((row) => toPublicProgramme(toProgramme(row))),
      schools: schoolsResult.rows.map(toSchool),
    };
    indexCache = { at: Date.now(), data };
    return data;
  } catch (error) {
    console.warn('[public-catalog] index fallback:', error instanceof Error ? error.message : error);
    return null;
  }
}
/** Clears cached catalogue data so the next request reads fresh rows (CMS publish hook). */
export function resetCatalogCache(): void {
  programmeCache.clear();
  schoolCache.clear();
  indexCache = null;
}
