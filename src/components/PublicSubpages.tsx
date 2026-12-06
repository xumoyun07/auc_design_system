import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  ExternalLink,
  FileText,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import {
  EDITORIAL_PHOTOS,
  INSTITUTION_PROFILE,
  PROGRAMMES,
  SCHOOLS,
  type Programme,
  type School,
} from '../data/catalog';
import { MOBILE_RATIONALES } from '../data/mobileRationales';
import {
  COPY,
  formatCurrencyMYR,
  formatCurrencyUSD,
  type Language,
} from '../data/i18n';
import { EditorialPhoto } from './EditorialPhoto';
import { HairlineFigure } from './HairlineFigure';
import { HeaderFigure } from './HeaderFigure';
import { InlineFigure } from './InlineFigure';
import type { SchoolDetailData } from '../utils/catalogMap';
import { ListToolbar, useListPager } from './ListLimit';

interface SubpageNavProps {
  lang: Language;
  onNavigatePage: (page: string, slug?: string, tab?: string) => void;
  onStartApply: (programmeSlug?: string) => void;
  onOpenPortal: (screenId?: string) => void;
  currentUid?: string | null;
}

/* ==================== 1. SCHOOLS INDEX & DETAIL ==================== */
export function SchoolsIndexView({
  lang,
  onNavigatePage,
  programmes,
  schools,
}: Pick<SubpageNavProps, 'lang' | 'onNavigatePage'> & { programmes?: Programme[]; schools?: School[] }) {
  const schoolList = schools && schools.length > 0 ? schools : SCHOOLS;
  const programmeList = programmes && programmes.length > 0 ? programmes : PROGRAMMES;
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="relative max-w-3xl border-b border-[var(--border-subtle)] pb-8">
        <HeaderFigure desktop="lockers" mobile="riffle" />
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
          {lang === 'ms' ? 'Struktur Akademik' : 'Academic Structure'}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[var(--text-primary)] sm:text-5xl">
          {lang === 'ms' ? 'Lapan Sekolah Khusus' : 'Eight Specialist Schools'}
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)] leading-relaxed">
          {lang === 'ms'
            ? 'Daripada asal-usul kami sebagai sekolah reka bentuk di Subang Jaya hingga 62 program merentasi kesihatan, kejuruteraan, hospitaliti, perniagaan dan teknologi maklumat.'
            : 'From our founding roots as a design school in Subang Jaya to 62 programmes spanning healthcare, engineering, hospitality, business, education, and computing.'}
        </p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
        {schoolList.map((school) => {
          const count = programmeList.filter((p) => p.schoolSlug === school.slug).length;
          return (
            <article
              key={school.slug}
              className="flex flex-col border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            >
              <EditorialPhoto
                src={school.heroPhoto}
                alt={school.heroAlt}
                caption={school.heroCaption}
                placeholderBrief={school.placeholderBrief}
                ratio="16:9"
              />
              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  <div className="flex items-baseline justify-between gap-2 text-xs text-[var(--text-secondary)]">
                    <span>{school.shortName} · USJ 1 Campus</span>
                    <span className="tabular-nums font-medium text-[var(--accent)]">
                      {count} {lang === 'ms' ? 'program' : 'programmes'}
                    </span>
                  </div>
                  <h2 className="mt-2 font-serif text-2xl font-normal text-[var(--text-primary)]">
                    {lang === 'ms' ? school.nameMs : school.name}
                  </h2>
                  <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {lang === 'ms' ? school.summaryMs : school.summary}
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                  <span className="text-xs text-[var(--text-secondary)]">
                    {lang === 'ms' ? 'Dekan: ' : 'Dean: '}
                    <strong className="font-medium text-[var(--text-primary)]">{school.dean}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigatePage('school', school.slug)}
                    className="inline-flex min-h-[var(--control-h)] items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
                  >
                    {lang === 'ms' ? 'Lihat sekolah' : 'View school'}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function SchoolDetailView({
  slug,
  lang,
  onNavigatePage,
  onStartApply,
  detail,
}: Pick<SubpageNavProps, 'lang' | 'onNavigatePage' | 'onStartApply'> & { slug: string; detail?: SchoolDetailData | null }) {
  const school = detail?.school ?? SCHOOLS.find((s) => s.slug === slug) ?? SCHOOLS[0];
  const schoolProgrammes =
    detail?.programmes && detail.programmes.length > 0
      ? detail.programmes
      : PROGRAMMES.filter((p) => p.schoolSlug === school.slug);

  return (
    <div className="relative mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <HeaderFigure desktop="rail" mobile="drawer" />
      <button
        type="button"
        onClick={() => onNavigatePage('schools')}
        className="inline-flex min-h-[var(--control-h)] items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {lang === 'ms' ? 'Semua 8 Sekolah' : 'All 8 Schools'}
      </button>

      <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
            {school.shortName} · USJ 1 Campus
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[var(--text-primary)] sm:text-5xl">
            {lang === 'ms' ? school.nameMs : school.name}
          </h1>
          <p className="mt-4 text-base text-[var(--text-secondary)] leading-relaxed">
            {lang === 'ms' ? school.summaryMs : school.summary}
          </p>
        </div>
        <div className="border-t border-[var(--border-subtle)] pt-4 lg:col-span-5 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-[var(--text-secondary)]">{school.deanRole}</dt>
              <dd className="mt-1 font-medium text-[var(--text-primary)]">{school.dean}</dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--text-secondary)]">
                {lang === 'ms' ? 'Program Ditawarkan' : 'Programmes'}
              </dt>
              <dd className="mt-1 font-medium tabular-nums text-[var(--text-primary)]">
                {schoolProgrammes.length}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs text-[var(--text-secondary)]">
                {lang === 'ms' ? 'Kemudahan Utama' : 'Key Facilities'}
              </dt>
              <dd className="mt-1 text-[var(--text-primary)]">{school.facilities.join(' · ')}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mt-8">
        <EditorialPhoto
          src={school.heroPhoto}
          alt={school.heroAlt}
          caption={school.heroCaption}
          placeholderBrief={school.placeholderBrief}
          ratio="band"
          priority
        />
      </div>

      <section className="mt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <h2 className="font-serif text-2xl font-normal text-[var(--text-primary)]">
            {lang === 'ms' ? 'Program di Sekolah Ini' : 'Programmes in this School'}
          </h2>
          <span className="text-xs tabular-nums text-[var(--text-secondary)]">
            {schoolProgrammes.length} {lang === 'ms' ? 'kelayakan' : 'qualifications'}
          </span>
        </div>

        <div className="divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          {schoolProgrammes.map((prog) => (
            <div
              key={prog.slug}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <div className="min-w-0">
                <p className="text-xs text-[var(--text-secondary)]">
                  {prog.level} · {prog.duration} · {prog.modes.join(', ')}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigatePage('programme', prog.slug)}
                  className="mt-0.5 text-left font-serif text-lg text-[var(--text-primary)] hover:text-[var(--accent)]"
                >
                  {prog.title}
                </button>
              </div>
              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="text-left sm:text-right">
                  <p className="text-sm font-medium tabular-nums text-[var(--text-primary)]">
                    {formatCurrencyMYR(prog.feeMyrPerYear, lang)}
                  </p>
                  <p className="text-xs tabular-nums text-[var(--text-secondary)]">
                    {formatCurrencyUSD(prog.feeUsdPerYear, lang)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onStartApply(prog.slug)}
                  className="inline-flex min-h-[var(--control-h)] items-center border border-[var(--accent)] px-4 text-sm font-medium text-[var(--accent)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-contrast)]"
                >
                  {lang === 'ms' ? 'Mohon' : 'Apply'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-2xl font-normal text-[var(--text-primary)]">
          {lang === 'ms' ? 'Staf Akademik (Sintetik PDPA)' : 'Academic Faculty (Synthetic PDPA)'}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {school.facultyMembers.map((member) => (
            <div key={member.name} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <p className="font-medium text-[var(--text-primary)]">{member.name}</p>
              <p className="mt-1 text-xs text-[var(--accent)]">{member.title}</p>
              <p className="mt-2 text-xs text-[var(--text-secondary)]">{member.specialty}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ==================== 2. ADMISSIONS (DESKTOP TABS + MOBILE STEPPER) ==================== */
export function AdmissionsView({
  lang,
  initialTab,
  onStartApply,
  onNavigatePage,
}: Pick<SubpageNavProps, 'lang' | 'onStartApply' | 'onNavigatePage'> & { initialTab?: string }) {
  const steps = [
    {
      id: 'local',
      num: '01',
      title: lang === 'ms' ? 'Pemohon Malaysia' : 'Malaysian Applicants',
      summary:
        'SPM (min 3 credits for Diploma, 5 for Foundation), STPM / A-Level / UEC / Matriculation (CGPA ≥ 2.00 for Bachelor’s), plus PTPTN eligibility.',
      items: [
        'Intakes every January, May, and September across 62 programmes.',
        'Upload IC copy, SPM/STPM/Diploma transcripts, and passport-sized photo directly from your phone.',
        'Receive conditional or unconditional offer letter inside AUC One within 3–5 working days.',
      ],
    },
    {
      id: 'international',
      num: '02',
      title: lang === 'ms' ? 'Antarabangsa & EMGS' : 'International & EMGS Visa',
      summary:
        'Applicants from 40+ countries follow one unified EMGS pipeline inside AUC One: Offer Letter -> Deposit (Billplz) -> EMGS Submission -> VAL -> eVAL -> Single-Entry Visa -> Student Pass.',
      items: [
        'Passport name and preferred name are both supported cleanly.',
        'eVAL application advances automatically only after confirmed Billplz deposit and complete verified documents.',
        'Both student and International Office see identical real-time EMGS status.',
      ],
    },
    {
      id: 'english',
      num: '03',
      title: lang === 'ms' ? 'Syarat Bahasa Inggeris' : 'English Requirements',
      summary:
        'Standardised IELTS, MUET, TOEFL, or PILC Intensive English placement depending on qualification level.',
      items: [
        'Foundation & Certificate: IELTS 4.5 / MUET Band 2.5 or PILC Placement.',
        'Diploma: IELTS 5.0 / MUET Band 3.0 or PILC Intensive English completion.',
        'Bachelor’s: IELTS 5.5–6.0 / MUET Band 3.5 · Master’s & PhD: IELTS 6.0 / MUET Band 4.0.',
      ],
    },
    {
      id: 'apel',
      num: '04',
      title: 'APEL (A) & APEL (C)',
      summary:
        'Accreditation of Prior Experiential Learning enables experienced practitioners to enter Diploma (T-4), Bachelor’s (T-6), or Master’s (T-7) programmes.',
      items: [
        'Submit career portfolio and verified employment evidence through AUC One.',
        'Structured MQA-aligned assessment with dedicated APEL assessors.',
        'Eligible for On-Campus, Open & Distance Learning (ODL), and Work-Based Learning modes.',
      ],
    },
  ];

  const initialIdx = Math.max(
    0,
    steps.findIndex((s) => s.id === initialTab)
  );
  const [activeIdx, setActiveIdx] = useState(initialIdx);
  const current = steps[activeIdx];

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="grid grid-cols-1 gap-6 border-b border-[var(--border-subtle)] pb-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
            {lang === 'ms' ? 'Kemasukan 2027' : 'Admissions 2027'}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[var(--text-primary)] sm:text-5xl">
            {lang === 'ms'
              ? 'Laluan jelas dari permohonan hingga pendaftaran'
              : 'One clear path from enquiry to enrolment'}
          </h1>
          <p className="mt-3 text-base text-[var(--text-secondary)] leading-relaxed">
            {lang === 'ms'
              ? 'Lengkapkan permohonan anda pada telefon dalam satu sesi — tanpa borang Google terpisah atau semakan e-mel manual.'
              : 'Complete your application on a phone in one sitting — replacing separate Google Forms and manual email follow-ups with live status tracking.'}
          </p>
        </div>
        <div className="flex flex-col justify-end gap-3 lg:col-span-4 lg:items-end">
          <InlineFigure desktop="elevator" mobile="stack" className="self-end" />
          <button
            type="button"
            onClick={() => onStartApply()}
            className="inline-flex min-h-[var(--control-h)] w-full items-center justify-center gap-2 bg-[var(--accent-solid)] px-6 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)] lg:w-auto"
          >
            {COPY[lang].applyNow}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('programmes')}
            className="inline-flex min-h-[var(--control-h)] w-full items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--text-primary)] lg:w-auto"
          >
            {COPY[lang].exploreProgrammes}
          </button>
        </div>
      </header>

      {/* Mobile-composed stepper progress + Desktop 4-tab bar */}
      <nav aria-label="Admissions pathways" className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {steps.map((step, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`min-h-[56px] border p-3 text-left transition-colors ${
                isActive
                  ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--text-primary)]'
              }`}
            >
              <span className="block font-mono text-[11px] text-[var(--accent)]">{step.num}</span>
              <span className="mt-0.5 block text-sm font-medium text-[var(--text-primary)]">{step.title}</span>
            </button>
          );
        })}
      </nav>

      {/* Active step panel */}
      <section className="mt-6 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="font-mono text-xs text-[var(--accent)]">
              STEP {current.num} OF 04
            </span>
            <h2 className="mt-2 font-serif text-2xl font-normal text-[var(--text-primary)] sm:text-3xl">
              {current.title}
            </h2>
            <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">{current.summary}</p>
            <ul className="mt-6 space-y-3 border-t border-[var(--border-subtle)] pt-5">
              {current.items.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
              <button
                type="button"
                disabled={activeIdx === 0}
                onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                className="inline-flex min-h-[var(--control-h)] items-center gap-1.5 border border-[var(--border-strong)] px-4 text-sm text-[var(--text-primary)] disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {lang === 'ms' ? 'Sebelumnya' : 'Previous'}
              </button>
              {activeIdx < steps.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setActiveIdx((i) => Math.min(steps.length - 1, i + 1))}
                  className="inline-flex min-h-[var(--control-h)] items-center gap-1.5 bg-[var(--text-primary)] px-5 text-sm font-medium text-[var(--text-inverse)] hover:opacity-90"
                >
                  {lang === 'ms' ? 'Langkah seterusnya' : 'Next pathway'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onStartApply()}
                  className="inline-flex min-h-[var(--control-h)] items-center gap-1.5 bg-[var(--accent-solid)] px-5 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
                >
                  {COPY[lang].applyNow}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
          <div className="lg:col-span-5">
            <EditorialPhoto
              src={EDITORIAL_PHOTOS.libraryCommons.src}
              alt={EDITORIAL_PHOTOS.libraryCommons.alt}
              caption={EDITORIAL_PHOTOS.libraryCommons.caption}
              ratio="4:3"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

/* ==================== 3. FEES & BILLPLZ GUIDE ==================== */
export function FeesView({
  lang,
  initialTab,
  onOpenPortal,
  onNavigatePage,
}: Pick<SubpageNavProps, 'lang' | 'onOpenPortal' | 'onNavigatePage'> & { initialTab?: string }) {
  const [tab, setTab] = useState<'tuition' | 'payment' | 'scholarships' | 'refund'>(
    initialTab === 'payment' || initialTab === 'scholarships' || initialTab === 'refund'
      ? initialTab
      : 'tuition'
  );
  const [levelFilter, setLevelFilter] = useState<string>('All');
  const levels = ['All', 'Foundation', 'Certificate', 'Diploma', "Bachelor's", "Master's", 'PhD'];

  const rows = useMemo(
    () =>
      levelFilter === 'All'
        ? PROGRAMMES
        : PROGRAMMES.filter((p) => p.level === levelFilter),
    [levelFilter]
  );
  const pager = useListPager(rows, [levelFilter]);
  const [hiddenColumns, setHiddenColumns] = useState<string[]>([]);
  const feeColumns = [
    { id: 'programme', label: 'Programme' },
    { id: 'level', label: 'Level' },
    { id: 'duration', label: 'Duration' },
    { id: 'myr', label: 'Malaysian / yr' },
    { id: 'usd', label: 'International / yr' },
  ];
  const columnVisible = (id: string) => !hiddenColumns.includes(id);
  const toggleColumn = (id: string) =>
    setHiddenColumns((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id]
    );

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="flex items-start justify-between gap-6 border-b border-[var(--border-subtle)] pb-8">
        <div>
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
          {lang === 'ms' ? 'Yuran & Pembiayaan' : 'Tuition & Financial Aid'}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[var(--text-primary)] sm:text-5xl">
          {lang === 'ms'
            ? 'Jadual Yuran Telus (RM & USD)'
            : 'Transparent Tuition Schedule (RM & USD)'}
        </h1>
        <p className="mt-3 max-w-3xl text-base text-[var(--text-secondary)]">
          {COPY[lang].billplzNotice}
        </p>
        </div>
        <InlineFigure desktop="plot" mobile="sieve" className="hidden lg:block" />
      </header>

      <div className="mt-6 flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-4">
        {[
          { id: 'tuition', label: lang === 'ms' ? 'Jadual Yuran' : 'Tuition Ledger' },
          { id: 'payment', label: lang === 'ms' ? 'Kaedah Billplz' : 'Billplz Payment Guide' },
          { id: 'scholarships', label: lang === 'ms' ? 'Biasiswa & PTPTN' : 'Scholarships & PTPTN' },
          { id: 'refund', label: lang === 'ms' ? 'Polisi Pemulangan' : 'Refund Policy' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`min-h-[var(--control-h)] border px-4 text-sm font-medium ${
              tab === item.id
                ? 'border-[var(--accent-solid)] bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--text-primary)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'tuition' && (
        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {levels.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`ds-control border px-3 text-xs font-medium ${
                    levelFilter === lvl
                      ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--text-inverse)]'
                      : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Standard enrolment deposit: <strong className="tabular-nums text-[var(--text-primary)]">RM 3,000</strong> · Unconfirmed fees shown explicitly as “{COPY[lang].tbc}”.
            </p>
          </div>

          <div id="fees-table" className="mt-4 border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <ul className="divide-y divide-[var(--border-subtle)] md:hidden">
              {pager.items.map((p) => (
                <li key={p.slug} className="p-4">
                  <button
                    type="button"
                    onClick={() => onNavigatePage('programme', p.slug)}
                    className="text-left font-medium text-[var(--text-primary)]"
                  >
                    {p.title}
                  </button>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {p.level} · {p.duration}
                  </p>
                  <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <dt className="text-[var(--text-secondary)]">Malaysian / yr</dt>
                      <dd className="mt-0.5 tabular-nums text-[var(--text-primary)]">{formatCurrencyMYR(p.feeMyrPerYear, lang)}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-secondary)]">International / yr</dt>
                      <dd className="mt-0.5 tabular-nums text-[var(--text-primary)]">{formatCurrencyUSD(p.feeUsdPerYear, lang)}</dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="ds-row border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                  {columnVisible('programme') && <th className="ds-cell font-medium">Programme</th>}
                  {columnVisible('level') && <th className="ds-cell font-medium">Level</th>}
                  {columnVisible('duration') && <th className="ds-cell font-medium">Duration</th>}
                  {columnVisible('myr') && <th className="ds-cell font-medium text-right">Malaysian / yr</th>}
                  {columnVisible('usd') && <th className="ds-cell font-medium text-right">International / yr</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {pager.items.map((p) => (
                  <tr key={p.slug} className="ds-row hover:bg-[var(--bg-surface-alt)]">
                    {columnVisible('programme') && (
                      <td className="ds-cell">
                        <button
                          type="button"
                          onClick={() => onNavigatePage('programme', p.slug)}
                          className="text-left font-medium text-[var(--text-primary)] hover:text-[var(--accent)]"
                        >
                          {p.title}
                        </button>
                      </td>
                    )}
                    {columnVisible('level') && <td className="ds-cell text-[var(--text-secondary)]">{p.level}</td>}
                    {columnVisible('duration') && <td className="ds-cell text-[var(--text-secondary)]">{p.duration}</td>}
                    {columnVisible('myr') && (
                      <td className="ds-cell text-right tabular-nums text-[var(--text-primary)]">
                        {formatCurrencyMYR(p.feeMyrPerYear, lang)}
                      </td>
                    )}
                    {columnVisible('usd') && (
                      <td className="ds-cell text-right tabular-nums text-[var(--text-primary)]">
                        {formatCurrencyUSD(p.feeUsdPerYear, lang)}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
          <ListToolbar
            lang={lang}
            scrollTargetId="fees-table"
            showColumnsOnMobile={false}
            from={pager.from}
            to={pager.to}
            total={pager.total}
            page={pager.page}
            totalPages={pager.totalPages}
            pageSize={pager.pageSize}
            onPageSizeChange={pager.setPageSize}
            onPrev={pager.prev}
            onNext={pager.next}
            columns={feeColumns.map((column) => ({
              ...column,
              visible: columnVisible(column.id),
              onToggle: () => toggleColumn(column.id),
            }))}
          />
        </section>
      )}

      {tab === 'payment' && (
        <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-8">
            <h2 className="font-serif text-2xl font-normal text-[var(--text-primary)]">
              Billplz Hosted Checkout — Zero Card Storage
            </h2>
            <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
              ALFA University College processes online fee deposits and semester invoices exclusively via Billplz hosted checkout. The public website never embeds a card input form, and card details never touch AUC One servers.
            </p>
            <ol className="mt-5 space-y-3 text-sm text-[var(--text-primary)]">
              <li>1. Sign in to AUC One (Applicant screen A13 or Student screen S08).</li>
              <li>2. Review your itemised RM (Malaysian) or USD (International) invoice lines.</li>
              <li>3. Click “Proceed to Billplz Hosted Checkout” to complete FPX or card payment on Billplz.</li>
              <li>4. Billplz returns a verified receipt webhook, reconciling your ledger and issuing an official receipt automatically.</li>
            </ol>
            <button
              type="button"
              onClick={() => onOpenPortal('S08')}
              className="mt-6 inline-flex min-h-[var(--control-h)] items-center gap-2 bg-[var(--accent-solid)] px-5 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
            >
              Open Student Pay Now (S08)
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-6 lg:col-span-4">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Dual-Currency Invoicing Rule</h3>
            <p className="mt-2 text-xs text-[var(--text-secondary)] leading-relaxed">
              Malaysian students are invoiced in Ringgit Malaysia (RM). International students are invoiced in US Dollars (USD). Both currencies are recorded against a single institutional general ledger for auditability.
            </p>
          </div>
        </section>
      )}

      {tab === 'scholarships' && (
        <section className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              title: 'ALFA Merit & International Waivers',
              detail: 'Merit tuition waivers based on SPM, STPM, UEC, or Diploma CGPA, plus regional 50%–100% partial/merit scholarship pathways for eligible Central Asian and international applicants.',
            },
            {
              title: 'PTPTN, Bank Rakyat & EPF Financing',
              detail: 'Malaysian students in MQA-accredited programmes may apply for PTPTN study loans, Bank Rakyat education financing, and eligible EPF Account 2 education withdrawals tracked in AUC One Finance (F07).',
            },
            {
              title: 'Corporate & Alumni Bursaries',
              detail: 'Partner employer sponsorship letters and sibling bursaries reconciled transparently against RM/USD receivable statements.',
            },
          ].map((card) => (
            <div key={card.title} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <h2 className="font-serif text-xl font-normal text-[var(--text-primary)]">{card.title}</h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">{card.detail}</p>
            </div>
          ))}
        </section>
      )}

      {tab === 'refund' && (
        <section className="mt-8 max-w-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-normal text-[var(--text-primary)]">
            Public Student Fee Refund Policy Summary
          </h2>
          <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
            In line with Malaysian private higher-education regulations, every refund requires a formal student or applicant request, Finance Officer verification, approval sign-off, and stored payment evidence. Exact statutory cut-off dates per intake are stated on your Offer Letter and verified inside AUC One Finance (F05).
          </p>
        </section>
      )}
    </div>
  );
}

/* ==================== 4. RESEARCH, CAMPUS LIFE, PILC, ABOUT ==================== */
export function ResearchView({ lang }: { lang: Language }) {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="relative max-w-3xl border-b border-[var(--border-subtle)] pb-8">
        <HeaderFigure desktop="branches" mobile="relay" />
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
          {lang === 'ms' ? 'Pusat Pengurusan Penyelidikan (RMC) & Pascasiswazah' : 'Research Management Centre (RMC) & Postgraduate Studies'}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal text-[var(--text-primary)] sm:text-5xl">
          Applied research rooted in design, health, quality education, and Southeast Asian cities
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          Guided by UN SDG 4 (Quality Education — ranked Top 5 Private &amp; Top 13 Overall in Malaysia in the 2024 THE Impact Rankings) and SDG 5 (Gender Equality), alongside our Centre for Postgraduate Studies established in 2022.
        </p>
      </header>
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
          { k: 'Publications & OER', v: 'Peer-reviewed outputs in tropical architecture, clinical pharmacy, education, and ASEAN management alongside Open Educational Resources (OER).' },
          { k: 'Active Grants & Ethics', v: 'Internal seed funding and industry WBL applied research grants governed by the Research Management Centre (RMC).' },
          { k: 'Conferences & MoUs', v: 'Annual Subang Jaya Design & Applied Sciences Colloquium and international academic collaborations including Universitas Muslim Indonesia.' },
          { k: 'Postgraduate Supervision', v: 'Master’s and PhD supervision across Management (MQA/FA15094), IT (MQA/FA16152), Education, and Computing.' },
        ].map((item) => (
          <div key={item.k} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <BookOpen className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="mt-3 font-serif text-xl text-[var(--text-primary)]">{item.k}</h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">{item.v}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CampusLifeView({ lang, onOpenPortal }: Pick<SubpageNavProps, 'lang' | 'onOpenPortal'>) {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="relative max-w-3xl border-b border-[var(--border-subtle)] pb-8">
        <HeaderFigure desktop="turntable" mobile="riffle" />
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
          Lot 13, Persiaran Kewajipan, USJ 1, Subang Jaya
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal text-[var(--text-primary)] sm:text-5xl">
          {lang === 'ms' ? 'Kehidupan Kampus & Kemudahan' : 'Campus Life, Studios & Accommodation'}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          Relocated in 2025 to our standalone USJ 1 campus building, bringing together 3,276 Malaysian and international students from over 40 countries.
        </p>
      </header>
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <figure className="lg:col-span-4">
          <div className="relative aspect-[3/4] overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-inset)]">
            <img
              src={EDITORIAL_PHOTOS.campusBuilding.src}
              alt={EDITORIAL_PHOTOS.campusBuilding.alt}
              className="photo-ambient-media h-full w-full object-cover object-top"
            />
            <div aria-hidden="true" className="photo-scrim-veil pointer-events-none absolute inset-0" />
          </div>
          <figcaption className="mt-2 text-xs italic text-[var(--text-secondary)]">
            {EDITORIAL_PHOTOS.campusBuilding.caption}
          </figcaption>
        </figure>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-8">
          <EditorialPhoto
            src={EDITORIAL_PHOTOS.designStudio.src}
            alt={EDITORIAL_PHOTOS.designStudio.alt}
            caption={EDITORIAL_PHOTOS.designStudio.caption}
            ratio="4:3"
          />
          <EditorialPhoto
            src={EDITORIAL_PHOTOS.culinaryKitchen.src}
            alt={EDITORIAL_PHOTOS.culinaryKitchen.alt}
            caption={EDITORIAL_PHOTOS.culinaryKitchen.caption}
            ratio="4:3"
          />
          <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:col-span-2">
            <h2 className="font-serif text-xl text-[var(--text-primary)]">Verified USJ 1 Teaching &amp; Student Facilities</h2>
            <ul className="mt-3 grid grid-cols-1 gap-2 text-sm text-[var(--text-secondary)] sm:grid-cols-2">
              <li>· 4 Apple iMac Computer Labs (AutoCAD, 3D Studio Max, Adobe Creative Cloud)</li>
              <li>· The ALFA Kitchen (Commercial Culinary Training Kitchen)</li>
              <li>· Art, Graphic Design &amp; Architecture Drafting Studios</li>
              <li>· Library &amp; Open Educational Resources (OER) Hub</li>
              <li>· Theatre Room &amp; Student Lounge</li>
              <li>· Student Counselling, Mental Health &amp; International Student Office</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        {[
          {
            title: '48.9% Local · 51.1% International',
            text: '1,601 Malaysian and 1,675 international students across 40+ countries supported by arrival orientation, clubs, and EMGS visa guidance.',
          },
          {
            title: 'Student Welfare & Counselling',
            text: 'Confidential campus counselling, mental health support, academic advising, and lifelong learning services aligned with UN SDG 4 & SDG 5.',
          },
          {
            title: 'Off-Campus Housing & Hostel Support',
            text: 'Managed hostel rooms and off-campus housing assistance near USJ 1 with transparent allocation and billing in AUC One (Screen S15).',
          },
        ].map((block) => (
          <div key={block.title} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="font-serif text-xl text-[var(--text-primary)]">{block.title}</h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">{block.text}</p>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onOpenPortal('S15')}
        className="mt-8 inline-flex min-h-[var(--control-h)] items-center gap-2 bg-[var(--text-primary)] px-5 text-sm font-medium text-[var(--text-inverse)] hover:opacity-90"
      >
        View Hostel Allocation in Student Portal (S15)
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function LanguageCentreView({ lang, onStartApply }: Pick<SubpageNavProps, 'lang' | 'onStartApply'>) {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="relative max-w-3xl border-b border-[var(--border-subtle)] pb-8">
        <HeaderFigure desktop="query" mobile="query" />
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
          PILC · Pusat Bahasa
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal text-[var(--text-primary)] sm:text-5xl">
          Preparatory & Intensive Language Centre (PILC)
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          Structured academic English placement and intensive progression for Malaysian and international applicants preparing for Diploma, Bachelor’s, and Postgraduate entry.
        </p>
      </header>
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        {[
          { level: 'Level 1–2 · Foundation English', duration: '12 Weeks / level', outcome: 'Academic reading, listening, and campus communication.' },
          { level: 'Level 3–4 · Pre-Diploma & Degree', duration: '12 Weeks / level', outcome: 'Essay citation, presentation skills, and IELTS/MUET readiness.' },
          { level: 'Placement Diagnostic', duration: 'On Arrival / Online', outcome: 'Places incoming international students accurately without delaying EMGS onboarding.' },
        ].map((c) => (
          <div key={c.level} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <p className="text-xs font-mono text-[var(--accent)]">{c.duration}</p>
            <h2 className="mt-2 font-serif text-xl text-[var(--text-primary)]">{c.level}</h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{c.outcome}</p>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onStartApply()}
        className="mt-8 inline-flex min-h-[var(--control-h)] items-center gap-2 bg-[var(--accent-solid)] px-6 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
      >
        {COPY[lang].applyNow}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function AboutView({ lang, onNavigatePage }: Pick<SubpageNavProps, 'lang' | 'onNavigatePage'>) {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="grid grid-cols-1 gap-8 border-b border-[var(--border-subtle)] pb-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
            {lang === 'ms' ? 'Mengenai Institusi' : 'About ALFA University College'} · {INSTITUTION_PROFILE.iptsRef}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-[var(--text-primary)] sm:text-5xl">
            {INSTITUTION_PROFILE.motto}. Founded in 1998, upgraded in 2021, thriving in USJ 1.
          </h1>
          <p className="mt-4 text-base text-[var(--text-secondary)] leading-relaxed">
            Located at {INSTITUTION_PROFILE.address}, ALFA University College serves 3,276 students (67.8% undergraduate, 32.2% postgraduate; 48.9% Malaysian, 51.1% international from 40+ countries) with ~390 academic/associated personnel and a reported 95% graduate employment rate within 6 months.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">Vision</p>
              <p className="mt-1.5 text-sm text-[var(--text-primary)] leading-relaxed">{INSTITUTION_PROFILE.vision}</p>
            </div>
            <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">Mission</p>
              <p className="mt-1.5 text-sm text-[var(--text-primary)] leading-relaxed">{INSTITUTION_PROFILE.mission}</p>
            </div>
          </div>
        </div>

        <figure className="lg:col-span-5">
          <div className="relative aspect-[3/4] max-w-sm overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-inset)] lg:ml-auto">
            <img
              src={EDITORIAL_PHOTOS.campusBuilding.src}
              alt={EDITORIAL_PHOTOS.campusBuilding.alt}
              className="photo-ambient-media h-full w-full object-cover object-top"
            />
            <div aria-hidden="true" className="photo-scrim-veil pointer-events-none absolute inset-0" />
          </div>
          <figcaption className="mt-2 text-xs italic text-[var(--text-secondary)] lg:text-right">
            {EDITORIAL_PHOTOS.campusBuilding.caption}
          </figcaption>
        </figure>
      </header>

      {/* Three Growth Phases */}
      <section className="mt-12">
        <h2 className="font-serif text-2xl font-normal text-[var(--text-primary)] sm:text-3xl">
          Institutional Heritage (1998 – 2025)
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          {INSTITUTION_PROFILE.historyPhases.map((phase) => (
            <div key={phase.period} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <p className="font-mono text-xs font-medium text-[var(--accent)]">{phase.period}</p>
              <h3 className="mt-2 font-serif text-xl text-[var(--text-primary)]">{phase.title}</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">{phase.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* RAISE Shared Core Values */}
      <section className="mt-12 border-t border-[var(--border-subtle)] pt-10">
        <h2 className="font-serif text-2xl font-normal text-[var(--text-primary)] sm:text-3xl">
          RAISE Core Values &amp; UN SDG Commitments
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {INSTITUTION_PROFILE.raiseValues.map((val) => (
            <div key={val.letter} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <span className="font-serif text-2xl text-[var(--accent)]">{val.letter}</span>
              <h3 className="mt-1 text-sm font-semibold text-[var(--text-primary)]">{val.title}</h3>
              <p className="mt-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">{val.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Official Executive Leadership & Board of Governors */}
      <section className="mt-12 border-t border-[var(--border-subtle)] pt-10">
        <div className="flex items-end justify-between gap-6">
          <h2 className="font-serif text-2xl font-normal text-[var(--text-primary)] sm:text-3xl">
            Executive Leadership &amp; Governance
          </h2>
          <InlineFigure desktop="vault" mobile="relay" />
        </div>
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          {INSTITUTION_PROFILE.leadership.map((leader) => (
            <div key={leader.name} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                {leader.role}
              </p>
              <h3 className="mt-2 font-serif text-xl text-[var(--text-primary)]">{leader.name}</h3>
              <p className="mt-2 text-xs text-[var(--text-secondary)] leading-relaxed">{leader.note}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              Board of Governors
            </h3>
            <ul className="mt-2 space-y-1 text-sm text-[var(--text-secondary)]">
              {INSTITUTION_PROFILE.boardOfGovernors.map((name) => (
                <li key={name}>· {name}</li>
              ))}
            </ul>
          </div>
          <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              Senior Academic Leadership
            </h3>
            <ul className="mt-2 space-y-1 text-sm text-[var(--text-secondary)]">
              {INSTITUTION_PROFILE.seniorAcademicFigures.map((name) => (
                <li key={name}>· {name}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Four Specialized Centres */}
      <section className="mt-12 border-t border-[var(--border-subtle)] pt-10">
        <h2 className="font-serif text-2xl font-normal text-[var(--text-primary)] sm:text-3xl">
          Four Specialized Centres
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {INSTITUTION_PROFILE.specializedCentres.map((centre) => (
            <div key={centre.name} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <p className="font-mono text-[11px] text-[var(--accent)]">{centre.established}</p>
              <h3 className="mt-1.5 font-serif text-lg text-[var(--text-primary)]">{centre.name}</h3>
              <p className="mt-2 text-xs text-[var(--text-secondary)] leading-relaxed">{centre.focus}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Rankings, Accreditations & Public Policies */}
      <section className="mt-12 border-t border-[var(--border-subtle)] pt-10">
        <h2 className="font-serif text-2xl font-normal text-[var(--text-primary)] sm:text-3xl">
          Rankings, Accreditation &amp; Public Policies
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
          {INSTITUTION_PROFILE.accreditationsAndRankings.map((item) => (
            <div key={item.title} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <h3 className="font-serif text-xl text-[var(--text-primary)]">{item.title}</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-[var(--text-secondary)]">
          Public governance notice: Only public academic regulations, student policies, and institutional accreditations are published here. Internal commercial contracts, insurance documents, and management strategy materials are strictly excluded.
        </p>
      </section>

      <div className="mt-10 border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-6">
        <h2 className="font-serif text-xl text-[var(--text-primary)]">
          Architecture &amp; Migration Documentation
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Inspect the complete 212 legacy URL migration table and our per-template mobile composition rationales.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigatePage('url-map')}
            className="min-h-[var(--control-h)] border border-[var(--text-primary)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--text-inverse)] hover:opacity-90"
          >
            Inspect 212 Legacy URL Map
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('accessibility')}
            className="min-h-[var(--control-h)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--text-primary)]"
          >
            WCAG 2.2 AA &amp; Mobile Rationales
          </button>
        </div>
      </div>
    </div>
  );
}

/* ==================== 6. PUBLIC AGENTS (ZERO COMMISSION) ==================== */
export function PublicAgentsView({
  lang,
  currentUid,
  onOpenPortal,
}: Pick<SubpageNavProps, 'lang' | 'currentUid' | 'onOpenPortal'>) {
  const [agencyName, setAgencyName] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [contactName, setContactName] = useState('');
  const [licenceNo, setLicenceNo] = useState('');
  const [pdpaConsent, setPdpaConsent] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'saved' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agencyName.trim() || !contactName.trim() || !pdpaConsent) {
      setErrorMsg('Please complete all required agency details and confirm PDPA consent.');
      setStatus('error');
      return;
    }
    setStatus('submitting');
    setErrorMsg('');
    try {
      if (currentUid) {
        const { persistEnquiry } = await import('../lib/firebase');
        await persistEnquiry({
          id: `agt-${Date.now()}`,
          ownerId: currentUid,
          kind: 'Agent Application',
          fullName: `${contactName.trim()} (${agencyName.trim()})`,
          country,
          programmeInterest: `Licence: ${licenceNo || 'Pending verification'}`,
          message: 'Representative onboarding application submitted via public /agents page.',
        });
      }
      setStatus('saved');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit agent application.');
      setStatus('error');
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="relative max-w-3xl border-b border-[var(--border-subtle)] pb-8">
        <HeaderFigure desktop="padlock" mobile="padlock" />
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
          International Recruitment Representatives
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal text-[var(--text-primary)] sm:text-5xl">
          Become an Approved ALFA Education Agent
        </h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
          {COPY[lang].agentRuleNotice}
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-7"
        >
          <h2 className="font-serif text-2xl font-normal text-[var(--text-primary)]">
            Representative Application (G11)
          </h2>
          <div>
            <label className="block text-xs font-medium text-[var(--text-primary)]">
              Registered Agency Name *
            </label>
            <input
              type="text"
              required
              value={agencyName}
              onChange={(e) => setAgencyName(e.target.value)}
              placeholder="e.g. Meridian Scholars Advisory"
              className="mt-1 min-h-[var(--control-h)] w-full border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[var(--text-primary)]">
                Primary Contact Person *
              </label>
              <input
                type="text"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Synthetic contact name"
                className="mt-1 min-h-[var(--control-h)] w-full border border-[var(--border-strong)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-primary)]">
                Primary Recruitment Country *
              </label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="mt-1 min-h-[var(--control-h)] w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
              >
                {['Nigeria', 'Bangladesh', 'China', 'Indonesia', 'Pakistan', 'Sri Lanka', 'Uzbekistan', 'Kazakhstan', 'Malaysia'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-primary)]">
              Company Registration / Business Licence Number
            </label>
            <input
              type="text"
              value={licenceNo}
              onChange={(e) => setLicenceNo(e.target.value)}
              placeholder="e.g. REG-2026-88412"
              className="mt-1 min-h-[var(--control-h)] w-full border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>
          <label className="flex items-start gap-2.5 pt-2 text-xs text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={pdpaConsent}
              onChange={(e) => setPdpaConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[var(--accent-solid)]"
            />
            <span>
              I consent to ALFA University College verifying these representative details under the Personal Data Protection Act 2010 (PDPA). I understand that commercial terms are agreed privately outside AUC One.
            </span>
          </label>

          {status === 'error' && (
            <p className="border border-[var(--accent)] bg-[var(--accent-tint)] p-3 text-xs text-[var(--accent)]">
              {errorMsg}
            </p>
          )}
          {status === 'saved' && (
            <p className="border border-[var(--text-primary)] bg-[var(--bg-surface-alt)] p-3 text-xs text-[var(--text-primary)]">
              Application logged for Admissions Office review. Commercial representation terms are discussed directly with approved agencies.
            </p>
          )}

          <button
            type="submit"
            disabled={status === 'submitting'}
            className="min-h-[var(--control-h)] bg-[var(--accent-solid)] px-6 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)] disabled:opacity-60"
          >
            {status === 'submitting' ? 'Submitting...' : 'Submit Representative Application'}
          </button>
        </form>

        <aside className="space-y-4 lg:col-span-5">
          <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-6">
            <ShieldCheck className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h3 className="mt-3 font-serif text-xl text-[var(--text-primary)]">
              What Approved Agents Can Do
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
              <li>· Submit applications on behalf of prospective students (G04).</li>
              <li>· Upload required academic and passport checklists (G06).</li>
              <li>· Track real-time Admissions and EMGS visa progress (G05).</li>
              <li>· View immutable student referral attribution records (G07).</li>
            </ul>
            <button
              type="button"
              onClick={() => onOpenPortal('G02')}
              className="mt-5 inline-flex min-h-[var(--control-h)] items-center gap-2 border border-[var(--text-primary)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--text-inverse)] hover:opacity-90"
            >
              Open Agent Portal (G02)
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ==================== 7. CONTACT, PRIVACY, ACCESSIBILITY, 212 URL MAP, 404 ==================== */
export function ContactView({ currentUid }: { currentUid?: string | null }) {
  const [fullName, setFullName] = useState('');
  const [kind, setKind] = useState<'Prospective Student' | 'Parent' | 'Media & Research'>('Prospective Student');
  const [country, setCountry] = useState('Malaysia');
  const [message, setMessage] = useState('');
  const [pdpaOk, setPdpaOk] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !message.trim() || !pdpaOk) return;
    if (currentUid) {
      const { persistEnquiry } = await import('../lib/firebase');
      await persistEnquiry({
        id: `enq-${Date.now()}`,
        ownerId: currentUid,
        kind,
        fullName: fullName.trim(),
        country,
        message: message.trim(),
      });
    }
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="relative max-w-3xl border-b border-[var(--border-subtle)] pb-8 md:pr-28">
        <HeaderFigure desktop="plug" mobile="plug" />
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
          USJ 1, Subang Jaya · Selangor
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal text-[var(--text-primary)] sm:text-5xl">
          Contact ALFA University College
        </h1>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <figure className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <div className="relative aspect-[3/4] max-h-[380px] overflow-hidden bg-[var(--bg-inset)]">
              <img
                src={EDITORIAL_PHOTOS.campusBuilding.src}
                alt={EDITORIAL_PHOTOS.campusBuilding.alt}
                className="photo-ambient-media h-full w-full object-cover object-top"
              />
              <div aria-hidden="true" className="photo-scrim-veil pointer-events-none absolute inset-0" />
            </div>
            <figcaption className="mt-2 text-xs italic text-[var(--text-secondary)]">
              {EDITORIAL_PHOTOS.campusBuilding.caption}
            </figcaption>
          </figure>

          <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
              <div>
                <h2 className="font-serif text-xl text-[var(--text-primary)]">USJ 1 Standalone Campus</h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  {INSTITUTION_PROFILE.address}
                </p>
                <dl className="mt-3 space-y-1 text-xs text-[var(--text-secondary)]">
                  <div><strong className="text-[var(--text-primary)]">Tel:</strong> {INSTITUTION_PROFILE.tel}</div>
                  <div><strong className="text-[var(--text-primary)]">Fax:</strong> {INSTITUTION_PROFILE.fax}</div>
                  <div><strong className="text-[var(--text-primary)]">Email:</strong> {INSTITUTION_PROFILE.email}</div>
                  <div><strong className="text-[var(--text-primary)]">Registration:</strong> {INSTITUTION_PROFILE.iptsRef}</div>
                </dl>
              </div>
            </div>
          </div>

          <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-5">
            <div className="flex items-center justify-between text-xs font-mono text-[var(--text-secondary)]">
              <span>USJ 1 · SUBANG JAYA · SELANGOR</span>
              <Building2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm text-[var(--text-primary)] font-medium">
              {INSTITUTION_PROFILE.transit}
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Highway access via {INSTITUTION_PROFILE.highways}. No third-party map tracking cookies are loaded before consent.
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-7">
          <h2 className="font-serif text-2xl font-normal text-[var(--text-primary)]">
            Send an Enquiry (Logged to Admissions CRM)
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[var(--text-primary)]">Full Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 min-h-[var(--control-h)] w-full border border-[var(--border-strong)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-primary)]">Enquiry Role</label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as typeof kind)}
                className="mt-1 min-h-[var(--control-h)] w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
              >
                <option value="Prospective Student">Prospective Student</option>
                <option value="Parent">Parent / Guardian</option>
                <option value="Media & Research">Media, Partner or Researcher</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-primary)]">Country</label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="mt-1 min-h-[var(--control-h)] w-full border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-primary)]">Message *</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1 w-full border border-[var(--border-strong)] p-3 text-sm"
            />
          </div>
          <label className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
            <input
              type="checkbox"
              required
              checked={pdpaOk}
              onChange={(e) => setPdpaOk(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[var(--accent-solid)]"
            />
            <span>
              Explicit PDPA 2010 consent: allow ALFA Admissions to respond to this enquiry. Marketing consent is never bundled and may be withdrawn at any time.
            </span>
          </label>
          {sent && (
            <p className="border border-[var(--text-primary)] bg-[var(--bg-surface-alt)] p-3 text-xs text-[var(--text-primary)]">
              Enquiry received and assigned to the Admissions CRM queue with a 24-hour follow-up target.
            </p>
          )}
          <button
            type="submit"
            className="min-h-[var(--control-h)] bg-[var(--accent-solid)] px-6 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
          >
            Submit Enquiry
          </button>
        </form>
      </div>
    </div>
  );
}

export function PrivacyNoticeView() {
  return (
    <div className="relative mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
      <HeaderFigure desktop="padlock" mobile="padlock" />
      <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
        PDPA 2010 · Cookie-Free Public Site
      </p>
      <h1 className="mt-2 font-serif text-3xl font-normal text-[var(--text-primary)] sm:text-4xl">
        Personal Data Protection Notice
      </h1>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-[var(--text-primary)]">
        <p>
          ALFA University College processes personal data strictly in accordance with Malaysia’s Personal Data Protection Act 2010 (PDPA). The public website operates without tracking cookies and never loads third-party marketing scripts prior to explicit consent.
        </p>
        <p>
          Sensitive documents inside AUC One (passports, medical clearance forms, disciplinary records) are isolated from general academic records and subject to role-based minimum access and retention schedules.
        </p>
        <p>
          Every student and staff user can view “Why can I see this / Who accessed my record” inside AUC One, withdraw marketing consent without losing platform access, and submit a data access, correction, or erasure request to the Data Protection Officer.
        </p>
      </div>
    </div>
  );
}

export function AccessibilityAndMobileView({
  onNavigatePage,
}: {
  onNavigatePage?: (page: string, slug?: string, tab?: string) => void;
}) {
  return (
    <div className="ds-section mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
      <header className="relative max-w-3xl border-b border-[var(--border-subtle)] pb-8">
        <HeaderFigure desktop="keyboard" mobile="sieve" />
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
          WCAG 2.2 AA · Mobile Composition Architecture
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal text-[var(--text-primary)] sm:text-5xl">
          Accessibility Statement &amp; Mobile Architecture
        </h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
          AUC One is engineered to meet WCAG 2.2 Level AA across every public page and platform role: ≥4.5:1 body text contrast, ≥3.0:1 UI border contrast, visible keyboard focus indicators, 44×44px accessibility touch floors on theme/density switchers and mobile navigation triggers, and composed mobile layouts verified at 390px and 1440px.
        </p>
        {onNavigatePage && (
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigatePage('design-system')}
              className="inline-flex min-h-[var(--control-h)] items-center gap-2 bg-[var(--accent-solid)] px-5 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
            >
              <span>Open Design System Reference</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </header>

      <section className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3" aria-label="WCAG 2.2 AA commitments">
        <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">01 · Contrast &amp; Theme Parity</p>
          <h2 className="mt-2 font-serif text-xl text-[var(--text-primary)]">50 / 50 Verified Pairs</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
            Every semantic foreground, surface, status triple, and UI border token is verified programmatically in both Light and Dark themes without CSS filters or inverted media.
          </p>
        </div>
        <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">02 · Keyboard &amp; Screen Readers</p>
          <h2 className="mt-2 font-serif text-xl text-[var(--text-primary)]">Zero-Trap Landmarks</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
            Skip-to-content links, semantic headings, labeled form inputs and selects, visible 2px focus outlines, and Escape-dismissible dialogs and drawers across all 134 screens.
          </p>
        </div>
        <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">03 · Touch Targets &amp; Motion</p>
          <h2 className="mt-2 font-serif text-xl text-[var(--text-primary)]">44×44px Floor &amp; Reduced Motion</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
            Global theme/density controls and mobile triggers keep a strict 44×44px touch floor even in compact mode, while <code className="font-mono text-xs">prefers-reduced-motion</code> disables transitions cleanly.
          </p>
        </div>
      </section>

      <section className="mt-12 border-t border-[var(--border-subtle)] pt-10">
        <h2 className="font-serif text-2xl font-normal text-[var(--text-primary)]">
          Mobile Composition Rationales (What Was Removed, Merged, and Promoted)
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {MOBILE_RATIONALES.map((r) => (
            <div key={r.template} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <h3 className="font-serif text-lg text-[var(--text-primary)]">{r.template}</h3>
              <dl className="mt-3 space-y-2 text-xs leading-relaxed">
                <div>
                  <dt className="font-semibold text-[var(--accent)]">Removed on mobile:</dt>
                  <dd className="text-[var(--text-secondary)]">{r.removed}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[var(--text-primary)]">Merged:</dt>
                  <dd className="text-[var(--text-secondary)]">{r.merged}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[var(--text-primary)]">Promoted:</dt>
                  <dd className="text-[var(--text-secondary)]">{r.promoted}</dd>
                </div>
                <div className="border-t border-[var(--border-subtle)] pt-2">
                  <dt className="font-semibold text-[var(--text-primary)]">Why:</dt>
                  <dd className="text-[var(--text-primary)]">{r.why}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function NotFoundView({ onNavigatePage }: Pick<SubpageNavProps, 'onNavigatePage'>) {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <HairlineFigure
        desktop="loupe"
        mobile="query"
        intensity={0.55}
        label="A magnifying glass over a ruled page"
        className="mx-auto mb-8 max-w-md"
      />
      <p className="font-mono text-xs text-[var(--accent)]">404 · PAGE NOT FOUND</p>
      <h1 className="mt-3 font-serif text-3xl text-[var(--text-primary)]">
        This institutional page has moved or does not exist
      </h1>
      <p className="mt-3 text-sm text-[var(--text-secondary)]">
        All 212 public URLs from alfa.edu.my are mapped to new pages or 301 redirects. Explore programmes or open the command search (⌘K).
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => onNavigatePage('home')}
          className="min-h-[var(--control-h)] bg-[var(--accent-solid)] px-5 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
        >
          Go to Home
        </button>
        <button
          type="button"
          onClick={() => onNavigatePage('programmes')}
          className="min-h-[var(--control-h)] border border-[var(--text-primary)] bg-[var(--bg-surface)] px-5 text-sm font-medium text-[var(--text-primary)]"
        >
          Browse 62 Programmes
        </button>
      </div>
    </div>
  );
}

// Re-export icons used externally if needed
export { ExternalLink, FileText };
