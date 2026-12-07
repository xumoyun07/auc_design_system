import type { Programme, PublicProgramme, School, StudyLevel, StudyMode } from '../data/catalog';

export interface ProgrammeRow {
  slug: string;
  title: string;
  school_slug: string;
  level: string;
  duration: string;
  credits: number | null;
  modes: string[] | null;
  intakes: string[] | null;
  mqa_code: string | null;
  fee_myr_per_year: number | null;
  fee_usd_per_year: number | null;
  deposit_myr: number;
  english_requirement: string;
  entry_routes: string[] | null;
  semesters: Array<{ semester: string; modules: string[] }> | null;
  careers: string[] | null;
  featured: boolean;
  photo_slot: string | null;
  photo_caption: string;
  photo_placeholder: string;
}

export interface SchoolRow {
  slug: string;
  name: string;
  name_ms: string | null;
  summary: string;
  summary_ms: string | null;
  short_name: string;
  dean: string;
  dean_role: string;
  hero_photo: string | null;
  hero_caption: string;
  hero_alt: string;
  facilities: string[] | null;
  faculty: Array<{ name: string; title: string; specialty: string }> | null;
}

const LEVELS: StudyLevel[] = ['Foundation', 'Certificate', 'Diploma', "Bachelor's", "Master's", 'PhD'];

export function toProgramme(row: ProgrammeRow): Programme {
  return {
    slug: row.slug,
    title: row.title,
    schoolSlug: row.school_slug,
    level: (LEVELS.includes(row.level as StudyLevel) ? row.level : 'Diploma') as StudyLevel,
    duration: row.duration,
    credits: row.credits,
    modes: (row.modes ?? []) as StudyMode[],
    intakes: row.intakes ?? [],
    mqaCode: row.mqa_code,
    feeMyrPerYear: row.fee_myr_per_year,
    feeUsdPerYear: row.fee_usd_per_year,
    depositMyr: row.deposit_myr,
    englishRequirement: row.english_requirement,
    entryRoutes: row.entry_routes ?? [],
    semesters: row.semesters ?? [],
    careers: row.careers ?? [],
    featured: row.featured,
    photoSlot: row.photo_slot ?? undefined,
    photoCaption: row.photo_caption,
    photoPlaceholder: row.photo_placeholder,
  };
}

export function toSchool(row: SchoolRow): School {
  return {
    slug: row.slug,
    name: row.name,
    nameMs: row.name_ms ?? row.name,
    shortName: row.short_name,
    dean: row.dean,
    deanRole: row.dean_role,
    summary: row.summary,
    summaryMs: row.summary_ms ?? row.summary,
    heroPhoto: row.hero_photo ?? undefined,
    heroCaption: row.hero_caption,
    heroAlt: row.hero_alt,
    facilities: row.facilities ?? [],
    facultyMembers: row.faculty ?? [],
  };
}

export function toPublicProgramme(programme: Programme): PublicProgramme {
  const { feeMyrPerYear: _feeMyr, feeUsdPerYear: _feeUsd, depositMyr: _deposit, ...rest } = programme;
  return rest;
}

export interface SchoolDetailData {
  school: School;
  programmes: PublicProgramme[];
}
