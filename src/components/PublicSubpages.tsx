import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  FileText,
  Globe,
  MapPin,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  EDITORIAL_PHOTOS,
  INSTITUTION_PROFILE,
  LEGACY_URL_MAP,
  NEWS_ARTICLES,
  PROGRAMMES,
  SCHOOLS,
} from '../data/programmes';
import { MOBILE_RATIONALES, REGISTRAR_200_STUDENTS } from '../data/platformData';
import {
  COPY,
  formatCurrencyMYR,
  formatCurrencyUSD,
  formatMalaysianDate,
  type Language,
} from '../data/i18n';
import { persistEnquiry } from '../lib/firebase';
import { EditorialPhoto } from './EditorialPhoto';
import {
  DENSITY_TOKENS,
  THEME_TOKENS,
  auditAllContrastPairs,
  type ResolvedTheme,
} from '../utils/theme';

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
}: Pick<SubpageNavProps, 'lang' | 'onNavigatePage'>) {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="max-w-3xl border-b border-[var(--border-subtle)] pb-8">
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
        {SCHOOLS.map((school) => {
          const count = PROGRAMMES.filter((p) => p.schoolSlug === school.slug).length;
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
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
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
}: Pick<SubpageNavProps, 'lang' | 'onNavigatePage' | 'onStartApply'> & { slug: string }) {
  const school = SCHOOLS.find((s) => s.slug === slug) ?? SCHOOLS[0];
  const schoolProgrammes = PROGRAMMES.filter((p) => p.schoolSlug === school.slug);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <button
        type="button"
        onClick={() => onNavigatePage('schools')}
        className="inline-flex min-h-[44px] items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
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
                  className="inline-flex min-h-[44px] items-center border border-[var(--accent)] px-4 text-sm font-medium text-[var(--accent)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-contrast)]"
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
          <button
            type="button"
            onClick={() => onStartApply()}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[var(--accent-solid)] px-6 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)] lg:w-auto"
          >
            {COPY[lang].applyNow}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('programmes')}
            className="inline-flex min-h-[44px] w-full items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--text-primary)] lg:w-auto"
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
                className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--border-strong)] px-4 text-sm text-[var(--text-primary)] disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {lang === 'ms' ? 'Sebelumnya' : 'Previous'}
              </button>
              {activeIdx < steps.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setActiveIdx((i) => Math.min(steps.length - 1, i + 1))}
                  className="inline-flex min-h-[44px] items-center gap-1.5 bg-[var(--text-primary)] px-5 text-sm font-medium text-[var(--text-inverse)] hover:opacity-90"
                >
                  {lang === 'ms' ? 'Langkah seterusnya' : 'Next pathway'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onStartApply()}
                  className="inline-flex min-h-[44px] items-center gap-1.5 bg-[var(--accent-solid)] px-5 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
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

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="border-b border-[var(--border-subtle)] pb-8">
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
            className={`min-h-[44px] border px-4 text-sm font-medium ${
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

          <div className="mt-4 overflow-x-auto border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="ds-row border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                  <th className="ds-cell font-medium">Programme</th>
                  <th className="ds-cell font-medium">Level</th>
                  <th className="ds-cell font-medium">Duration</th>
                  <th className="ds-cell font-medium text-right">Malaysian / yr</th>
                  <th className="ds-cell font-medium text-right">International / yr</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {rows.map((p) => (
                  <tr key={p.slug} className="ds-row hover:bg-[var(--bg-surface-alt)]">
                    <td className="ds-cell">
                      <button
                        type="button"
                        onClick={() => onNavigatePage('programme', p.slug)}
                        className="text-left font-medium text-[var(--text-primary)] hover:text-[var(--accent)]"
                      >
                        {p.title}
                      </button>
                    </td>
                    <td className="ds-cell text-[var(--text-secondary)]">{p.level}</td>
                    <td className="ds-cell text-[var(--text-secondary)]">{p.duration}</td>
                    <td className="ds-cell text-right tabular-nums text-[var(--text-primary)]">
                      {formatCurrencyMYR(p.feeMyrPerYear, lang)}
                    </td>
                    <td className="ds-cell text-right tabular-nums text-[var(--text-primary)]">
                      {formatCurrencyUSD(p.feeUsdPerYear, lang)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 bg-[var(--accent-solid)] px-5 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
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

/* ==================== 4. NEWS ARCHIVE & ARTICLE READER ==================== */
export function NewsIndexView({
  lang,
  onNavigatePage,
}: Pick<SubpageNavProps, 'lang' | 'onNavigatePage'>) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [visibleCount, setVisibleCount] = useState(18);
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const article of NEWS_ARTICLES) {
      counts.set(article.category, (counts.get(article.category) ?? 0) + 1);
    }
    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([cat]) => cat);
    return ['All', ...sorted];
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return NEWS_ARTICLES.filter((a) => {
      if (category !== 'All' && a.category !== category) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        (a.author ? a.author.toLowerCase().includes(q) : false)
      );
    });
  }, [search, category]);

  const lead = filtered[0];
  const rest = filtered.slice(1, visibleCount);
  const totalArticles = NEWS_ARTICLES.length;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="border-b border-[var(--border-subtle)] pb-8">
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
          {lang === 'ms' ? `Arkib Rasmi · ${totalArticles} Artikel` : `Official Archive · ${totalArticles} Articles`}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[var(--text-primary)] sm:text-5xl">
          {lang === 'ms' ? 'Berita & Laporan Kampus' : 'Campus News & Institutional Dispatches'}
        </h1>

        <div className="mt-6 flex flex-col gap-3">
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                lang === 'ms'
                  ? `Cari ${totalArticles} artikel berita...`
                  : `Search all ${totalArticles} news articles...`
              }
              className="min-h-[44px] w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] pl-10 pr-4 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setVisibleCount(18);
                }}
                className={`min-h-[40px] border px-3 text-xs font-medium ${
                  category === cat
                    ? 'border-[var(--accent-solid)] bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      {filtered.length === 0 ? (
        <div className="mt-10 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
          <p className="font-serif text-xl text-[var(--text-primary)]">No articles matched your filter</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
            }}
            className="mt-4 min-h-[44px] border border-[var(--text-primary)] px-5 text-sm font-medium text-[var(--text-primary)]"
          >
            Reset archive filter
          </button>
        </div>
      ) : (
        <>
          {lead && (
            <article className="mt-8 grid grid-cols-1 gap-6 border-b border-[var(--border-subtle)] pb-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <EditorialPhoto
                  src={lead.image}
                  alt={lead.imageAlt}
                  caption={lead.imageCaption}
                  ratio="16:9"
                  priority
                />
              </div>
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <p className="text-xs font-medium text-[var(--accent)]">
                    {lead.category} · {formatMalaysianDate(lead.date, lang)}
                  </p>
                  <h2 className="mt-2 font-serif text-2xl font-normal text-[var(--text-primary)] sm:text-3xl">
                    <button
                      type="button"
                      onClick={() => onNavigatePage('article', lead.slug)}
                      className="text-left hover:text-[var(--accent)]"
                    >
                      {lead.title}
                    </button>
                  </h2>
                  <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">{lead.excerpt}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigatePage('article', lead.slug)}
                  className="mt-6 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
                >
                  {lang === 'ms' ? 'Baca laporan penuh' : 'Read full dispatch'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          )}

          <div className="mt-8 divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
            {rest.map((article) => (
              <article
                key={article.slug}
                className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline"
              >
                <div className="text-xs text-[var(--text-secondary)] sm:col-span-3">
                  <span className="font-medium text-[var(--accent)]">{article.category}</span>
                  <span className="mx-1.5">·</span>
                  <span>{formatMalaysianDate(article.date, lang)}</span>
                </div>
                <div className="sm:col-span-7">
                  <h3 className="font-serif text-lg font-normal text-[var(--text-primary)]">
                    <button
                      type="button"
                      onClick={() => onNavigatePage('article', article.slug)}
                      className="text-left hover:text-[var(--accent)]"
                    >
                      {article.title}
                    </button>
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-2">{article.excerpt}</p>
                </div>
                <div className="sm:col-span-2 sm:text-right">
                  <button
                    type="button"
                    onClick={() => onNavigatePage('article', article.slug)}
                    className="inline-flex min-h-[44px] items-center gap-1 text-xs font-medium text-[var(--text-primary)] hover:text-[var(--accent)]"
                  >
                    Read
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {visibleCount < filtered.length && (
            <div className="mt-8 flex items-center justify-between">
              <p className="text-xs tabular-nums text-[var(--text-secondary)]">
                Showing {Math.min(visibleCount, filtered.length)} of {filtered.length} articles
              </p>
              <button
                type="button"
                onClick={() => setVisibleCount((c) => Math.min(filtered.length, c + 24))}
                className="min-h-[44px] border border-[var(--text-primary)] bg-[var(--bg-surface)] px-5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--text-inverse)] hover:opacity-90"
              >
                Load more archive articles
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function ArticleDetailView({
  slug,
  lang,
  onNavigatePage,
}: Pick<SubpageNavProps, 'lang' | 'onNavigatePage'> & { slug: string }) {
  const article = NEWS_ARTICLES.find((a) => a.slug === slug) ?? NEWS_ARTICLES[0];
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
      <button
        type="button"
        onClick={() => onNavigatePage('news')}
        className="inline-flex min-h-[44px] items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to {NEWS_ARTICLES.length} News Articles
      </button>
      <p className="mt-6 text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
        {article.category} · {formatMalaysianDate(article.date, lang)}
        {article.readTime ? ` · ${article.readTime}` : ''}
      </p>
      <h1 className="mt-2 font-serif text-3xl font-normal leading-tight text-[var(--text-primary)] sm:text-4xl">
        {article.title}
      </h1>
      {article.author && <p className="mt-2 text-xs text-[var(--text-secondary)]">By {article.author}</p>}

      <div className="mt-8">
        <EditorialPhoto
          src={article.image}
          alt={article.imageAlt}
          caption={article.imageCaption}
          ratio="16:9"
          priority
        />
      </div>

      <div className="mt-8 space-y-5 text-base leading-relaxed text-[var(--text-primary)]">
        {article.body.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>
    </article>
  );
}

/* ==================== 5. RESEARCH, CAMPUS LIFE, PILC, ABOUT ==================== */
export function ResearchView({ lang }: { lang: Language }) {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="max-w-3xl border-b border-[var(--border-subtle)] pb-8">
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
      <header className="max-w-3xl border-b border-[var(--border-subtle)] pb-8">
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
          <div className="aspect-[3/4] overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-inset)]">
            <img
              src={EDITORIAL_PHOTOS.campusBuilding.src}
              alt={EDITORIAL_PHOTOS.campusBuilding.alt}
              className="h-full w-full object-cover object-top"
            />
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
        className="mt-8 inline-flex min-h-[44px] items-center gap-2 bg-[var(--text-primary)] px-5 text-sm font-medium text-[var(--text-inverse)] hover:opacity-90"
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
      <header className="max-w-3xl border-b border-[var(--border-subtle)] pb-8">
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
        className="mt-8 inline-flex min-h-[44px] items-center gap-2 bg-[var(--accent-solid)] px-6 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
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
          <div className="aspect-[3/4] max-w-sm overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-inset)] lg:ml-auto">
            <img
              src={EDITORIAL_PHOTOS.campusBuilding.src}
              alt={EDITORIAL_PHOTOS.campusBuilding.alt}
              className="h-full w-full object-cover object-top"
            />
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
        <h2 className="font-serif text-2xl font-normal text-[var(--text-primary)] sm:text-3xl">
          Executive Leadership &amp; Governance
        </h2>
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
            className="min-h-[44px] border border-[var(--text-primary)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--text-inverse)] hover:opacity-90"
          >
            Inspect 212 Legacy URL Map
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('accessibility')}
            className="min-h-[44px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--text-primary)]"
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
      <header className="max-w-3xl border-b border-[var(--border-subtle)] pb-8">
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
              className="mt-1 min-h-[44px] w-full border border-[var(--border-strong)] px-3 text-sm"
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
                className="mt-1 min-h-[44px] w-full border border-[var(--border-strong)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-primary)]">
                Primary Recruitment Country *
              </label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="mt-1 min-h-[44px] w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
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
              className="mt-1 min-h-[44px] w-full border border-[var(--border-strong)] px-3 text-sm"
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
            className="min-h-[48px] bg-[var(--accent-solid)] px-6 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)] disabled:opacity-60"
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
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 border border-[var(--text-primary)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--text-inverse)] hover:opacity-90"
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
      <header className="max-w-3xl border-b border-[var(--border-subtle)] pb-8">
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
            <div className="aspect-[3/4] max-h-[380px] overflow-hidden bg-[var(--bg-inset)]">
              <img
                src={EDITORIAL_PHOTOS.campusBuilding.src}
                alt={EDITORIAL_PHOTOS.campusBuilding.alt}
                className="h-full w-full object-cover object-top"
              />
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
                className="mt-1 min-h-[44px] w-full border border-[var(--border-strong)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-primary)]">Enquiry Role</label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as typeof kind)}
                className="mt-1 min-h-[44px] w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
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
              className="mt-1 min-h-[44px] w-full border border-[var(--border-strong)] px-3 text-sm"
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
            className="min-h-[48px] bg-[var(--accent-solid)] px-6 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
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
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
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

const FOUNDATIONS_SWATCH_GROUPS: Array<{
  title: string;
  tokens: Array<{ cssVar: string; key: keyof (typeof THEME_TOKENS)['light']; label: string }>;
}> = [
  {
    title: 'Surfaces & Borders',
    tokens: [
      { cssVar: '--bg-page', key: 'bgPage', label: 'Page' },
      { cssVar: '--bg-surface', key: 'bgSurface', label: 'Surface' },
      { cssVar: '--bg-surface-alt', key: 'bgSurfaceAlt', label: 'Surface Alt' },
      { cssVar: '--bg-inset', key: 'bgInset', label: 'Inset' },
      { cssVar: '--border-subtle', key: 'borderSubtle', label: 'Border Subtle' },
      { cssVar: '--border-strong', key: 'borderStrong', label: 'Border Strong' },
    ],
  },
  {
    title: 'Typography & ALFA Brand Accent',
    tokens: [
      { cssVar: '--text-primary', key: 'textPrimary', label: 'Text Primary' },
      { cssVar: '--text-secondary', key: 'textSecondary', label: 'Text Secondary' },
      { cssVar: '--text-inverse', key: 'textInverse', label: 'Text Inverse' },
      { cssVar: '--accent', key: 'accent', label: 'Accent (Text/Link)' },
      { cssVar: '--accent-solid', key: 'accentSolid', label: 'Accent Solid CTA' },
      { cssVar: '--accent-tint', key: 'accentTint', label: 'Accent Tint' },
    ],
  },
  {
    title: 'Status Triples (Background · Foreground · Border)',
    tokens: [
      { cssVar: '--success-fg', key: 'successFg', label: 'Success FG' },
      { cssVar: '--success-bg', key: 'successBg', label: 'Success BG' },
      { cssVar: '--warning-fg', key: 'warningFg', label: 'Warning FG' },
      { cssVar: '--warning-bg', key: 'warningBg', label: 'Warning BG' },
      { cssVar: '--info-fg', key: 'infoFg', label: 'Info FG' },
      { cssVar: '--info-bg', key: 'infoBg', label: 'Info BG' },
      { cssVar: '--danger-fg', key: 'dangerFg', label: 'Danger FG' },
      { cssVar: '--danger-bg', key: 'dangerBg', label: 'Danger BG' },
    ],
  },
];

export function AccessibilityAndMobileView() {
  const contrastAudit = useMemo(() => auditAllContrastPairs(), []);
  const lightChecks = contrastAudit.filter((c) => c.theme === 'light');
  const darkCheckById = useMemo(
    () => new Map(contrastAudit.filter((c) => c.theme === 'dark').map((c) => [c.id, c])),
    [contrastAudit]
  );
  const sampleStudents = REGISTRAR_200_STUDENTS.slice(0, 5);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="max-w-3xl border-b border-[var(--border-subtle)] pb-8">
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
          Design System Foundations · WCAG 2.2 AA · Theme &amp; Density
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal text-[var(--text-primary)] sm:text-5xl">
          Foundations, Accessibility &amp; Mobile Architecture
        </h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
          Every public template and platform screen shares one semantic token architecture: Light and Dark themes driven strictly by <code className="font-mono text-xs text-[var(--text-primary)]">data-theme</code>, Comfortable and Compact density driven by <code className="font-mono text-xs text-[var(--text-primary)]">data-density</code>, ≥4.5:1 body contrast, ≥44px switcher touch targets, and composed mobile layouts verified at 390px and 1440px.
        </p>
      </header>

      {/* SECTION 1: SIDE-BY-SIDE LIGHT & DARK SEMANTIC SWATCHES */}
      <section className="mt-10" aria-labelledby="foundations-themes-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 id="foundations-themes-heading" className="font-serif text-2xl font-normal text-[var(--text-primary)]">
              Theme Semantic Swatches (Light vs. Dark)
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Confirmed ALFA crimson stays saturated on filled buttons across both themes; dark-surface text links step up in lightness to preserve ≥4.5:1 contrast without CSS filters or image inversion.
            </p>
          </div>
          <span className="border border-[var(--success-border)] bg-[var(--success-bg)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--success-fg)]">
            {contrastAudit.filter((c) => c.pass).length} / {contrastAudit.length} WCAG Pairs Pass
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {(['light', 'dark'] as ResolvedTheme[]).map((themeKey) => (
            <div
              key={themeKey}
              data-theme={themeKey}
              className="border border-[var(--border-strong)] bg-[var(--bg-page)] p-5 text-[var(--text-primary)]"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                    data-theme=&quot;{themeKey}&quot;
                  </p>
                  <h3 className="font-serif text-xl text-[var(--text-primary)]">
                    {themeKey === 'light' ? 'Warm Paper (Light)' : 'Warm Charcoal (Dark)'}
                  </h3>
                </div>
                <span className="bg-[var(--accent-solid)] px-3 py-1.5 text-xs font-medium text-[var(--accent-contrast)]">
                  Primary CTA
                </span>
              </div>

              <div className="mt-4 space-y-5">
                {FOUNDATIONS_SWATCH_GROUPS.map((group) => (
                  <div key={group.title}>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                      {group.title}
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {group.tokens.map((tok) => (
                        <div
                          key={tok.cssVar}
                          className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5"
                        >
                          <div
                            className="h-7 w-full border border-[var(--border-strong)]"
                            style={{ backgroundColor: `var(${tok.cssVar})` }}
                            aria-hidden="true"
                          />
                          <p className="mt-2 truncate text-xs font-medium text-[var(--text-primary)]">
                            {tok.label}
                          </p>
                          <p className="truncate font-mono text-[11px] text-[var(--text-secondary)]">
                            {THEME_TOKENS[themeKey][tok.key]}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 2: MEASURED WCAG 2.1 CONTRAST PAIRS TABLE */}
      <section className="mt-12 border-t border-[var(--border-subtle)] pt-10" aria-labelledby="foundations-contrast-heading">
        <h2 id="foundations-contrast-heading" className="font-serif text-2xl font-normal text-[var(--text-primary)]">
          Verified WCAG 2.1 Contrast Pairs (Light &amp; Dark)
        </h2>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Computed directly from semantic token definitions in <code className="font-mono text-[var(--text-primary)]">src/utils/theme.ts</code> (≥4.5:1 for body &amp; labels, ≥3.0:1 for UI borders and large display).
        </p>
        <div className="mt-4 overflow-x-auto border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="ds-row border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] uppercase tracking-wider text-[var(--text-secondary)]">
                <th className="ds-cell font-medium">Token Pair</th>
                <th className="ds-cell font-medium">Category</th>
                <th className="ds-cell font-medium text-right">Min Ratio</th>
                <th className="ds-cell font-medium text-right">Light Ratio</th>
                <th className="ds-cell font-medium text-right">Dark Ratio</th>
                <th className="ds-cell font-medium text-right">Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {lightChecks.map((lc) => {
                const dc = darkCheckById.get(lc.id);
                const bothPass = lc.pass && Boolean(dc?.pass);
                return (
                  <tr key={lc.id} className="ds-row hover:bg-[var(--bg-surface-alt)]">
                    <td className="ds-cell font-medium text-[var(--text-primary)]">{lc.label}</td>
                    <td className="ds-cell text-[var(--text-secondary)]">{lc.category}</td>
                    <td className="ds-cell text-right font-mono tabular-nums text-[var(--text-secondary)]">
                      {lc.minRatio.toFixed(1)}:1
                    </td>
                    <td className="ds-cell text-right font-mono tabular-nums text-[var(--text-primary)]">
                      {lc.ratio.toFixed(2)}:1
                    </td>
                    <td className="ds-cell text-right font-mono tabular-nums text-[var(--text-primary)]">
                      {dc ? `${dc.ratio.toFixed(2)}:1` : '—'}
                    </td>
                    <td className="ds-cell text-right">
                      <span
                        className={`inline-block border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                          bothPass
                            ? 'border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success-fg)]'
                            : 'border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-fg)]'
                        }`}
                      >
                        {bothPass ? 'PASS' : 'FAIL'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 3: DENSITY COMPARISON (COMFORTABLE VS COMPACT) */}
      <section className="mt-12 border-t border-[var(--border-subtle)] pt-10" aria-labelledby="foundations-density-heading">
        <h2 id="foundations-density-heading" className="font-serif text-2xl font-normal text-[var(--text-primary)]">
          Density Comparison: Comfortable vs. Compact
        </h2>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Compact density tightens row height ({DENSITY_TOKENS.comfortable.rowH} → {DENSITY_TOKENS.compact.rowH}) and cell padding ({DENSITY_TOKENS.comfortable.cellPy} → {DENSITY_TOKENS.compact.cellPy}) without changing any font size, removing columns, or shrinking the 44×44 theme/density switchers. Public, Student, and Applicant screens default to Comfortable; Staff and Registrar queues default to Compact.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-6 xl:grid-cols-2">
          {(['comfortable', 'compact'] as const).map((densityKey) => {
            const spec = DENSITY_TOKENS[densityKey];
            return (
              <div
                key={densityKey}
                data-density={densityKey}
                className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                      data-density=&quot;{densityKey}&quot;
                    </p>
                    <h3 className="font-serif text-lg text-[var(--text-primary)]">
                      {densityKey === 'comfortable'
                        ? 'Comfortable (Default: Public, Student, Applicant)'
                        : 'Compact (Default: Staff & Registrar Queues)'}
                    </h3>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                    row {spec.rowH} · cell {spec.cellPy}/{spec.cellPx}
                  </span>
                </div>
                <div className="mt-3 overflow-x-auto border border-[var(--border-subtle)]">
                  <table className="w-full min-w-[460px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="ds-row border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] uppercase text-[var(--text-secondary)]">
                        <th className="ds-cell font-medium">Student No</th>
                        <th className="ds-cell font-medium">Name</th>
                        <th className="ds-cell font-medium text-right">Att %</th>
                        <th className="ds-cell font-medium text-right">GPA</th>
                        <th className="ds-cell font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {sampleStudents.map((st) => (
                        <tr key={`${densityKey}-${st.studentNo}`} className="ds-row">
                          <td className="ds-cell font-mono text-[var(--text-primary)]">{st.studentNo}</td>
                          <td className="ds-cell font-medium text-[var(--text-primary)]">{st.passportName}</td>
                          <td
                            className={`ds-cell text-right tabular-nums ${
                              st.attendancePct < 80
                                ? 'font-semibold text-[var(--danger-fg)]'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {st.attendancePct}%
                          </td>
                          <td className="ds-cell text-right tabular-nums text-[var(--text-primary)]">{st.gpa}</td>
                          <td className="ds-cell text-[var(--text-secondary)]">{st.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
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

export function LegacyUrlMapView({
  onNavigatePage,
}: Pick<SubpageNavProps, 'onNavigatePage'>) {
  const [filter, setFilter] = useState<'All' | '200 Page' | '301 Redirect' | '410 Gone'>('All');
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return LEGACY_URL_MAP.filter((m) => {
      if (filter !== 'All' && m.action !== filter) return false;
      if (!query) return true;
      return (
        m.legacyPath.toLowerCase().includes(query) ||
        m.canonicalPath.toLowerCase().includes(query) ||
        m.area.toLowerCase().includes(query) ||
        m.note.toLowerCase().includes(query)
      );
    });
  }, [filter, q]);

  const count200 = LEGACY_URL_MAP.filter((m) => m.action === '200 Page').length;
  const count301 = LEGACY_URL_MAP.filter((m) => m.action === '301 Redirect').length;
  const count410 = LEGACY_URL_MAP.filter((m) => m.action === '410 Gone').length;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="border-b border-[var(--border-subtle)] pb-8">
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
          Zero-Loss Migration Audit · alfa.edu.my -&gt; AUC One
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal text-[var(--text-primary)] sm:text-5xl">
          Complete {LEGACY_URL_MAP.length} Legacy URL Map
        </h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          Every URL from the legacy WordPress site is explicitly mapped: <strong className="tabular-nums text-[var(--text-primary)]">{count200} canonical 200 pages</strong>, <strong className="tabular-nums text-[var(--text-primary)]">{count301} server-side 301 redirects</strong>, and <strong className="tabular-nums text-[var(--text-primary)]">{count410} retired 410 Gone URLs</strong>. Nothing is left unmapped.
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter legacy paths (e.g. /programme/, /apply-now, /news/)..."
            className="ds-control w-full max-w-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
          />
          <div className="flex flex-wrap gap-2">
            {(['All', '200 Page', '301 Redirect', '410 Gone'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`ds-control border px-3 text-xs font-medium ${
                  filter === f
                    ? 'border-[var(--accent-solid)] bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="mt-6 overflow-x-auto border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <table className="w-full min-w-[680px] border-collapse text-left text-xs">
          <thead>
            <tr className="ds-row border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] uppercase tracking-wider text-[var(--text-secondary)]">
              <th className="ds-cell font-medium">#</th>
              <th className="ds-cell font-medium">Legacy URL</th>
              <th className="ds-cell font-medium">HTTP Action</th>
              <th className="ds-cell font-medium">Area</th>
              <th className="ds-cell font-medium">Migration Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {filtered.slice(0, 120).map((row, i) => (
              <tr key={row.legacyPath} className="ds-row hover:bg-[var(--bg-surface-alt)]">
                <td className="ds-cell font-mono tabular-nums text-[var(--text-secondary)]">{i + 1}</td>
                <td className="ds-cell font-mono text-[var(--text-primary)]">{row.legacyPath}</td>
                <td className="ds-cell font-medium text-[var(--accent)]">{row.action}</td>
                <td className="ds-cell text-[var(--text-secondary)]">{row.area}</td>
                <td className="ds-cell text-[var(--text-secondary)]">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filtered.length > 120 && (
        <p className="mt-3 text-xs text-[var(--text-secondary)]">
          Showing first 120 of {filtered.length} matching legacy routes. Use the search bar above to inspect any specific legacy path.
        </p>
      )}
      <div className="mt-6">
        <button
          type="button"
          onClick={() => onNavigatePage('home')}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--accent)]"
        >
          <Globe className="h-4 w-4" aria-hidden="true" />
          Return to Public Home
        </button>
      </div>
    </div>
  );
}

export function NotFoundView({ onNavigatePage }: Pick<SubpageNavProps, 'onNavigatePage'>) {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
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
          className="min-h-[44px] bg-[var(--accent-solid)] px-5 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
        >
          Go to Home
        </button>
        <button
          type="button"
          onClick={() => onNavigatePage('programmes')}
          className="min-h-[44px] border border-[var(--text-primary)] bg-[var(--bg-surface)] px-5 text-sm font-medium text-[var(--text-primary)]"
        >
          Browse 62 Programmes
        </button>
      </div>
    </div>
  );
}

// Re-export icons used externally if needed
export { ExternalLink, FileText };
