import { ArrowRight, Bookmark, BookmarkCheck, Search } from 'lucide-react';
import {
  EDITORIAL_PHOTOS,
  INSTITUTION_PROFILE,
  NEWS_ARTICLES,
  PROGRAMMES,
  SCHOOLS,
} from '../data/programmes';
import {
  COPY,
  formatCurrencyMYR,
  formatCurrencyUSD,
  formatMalaysianDate,
  type Language,
} from '../data/i18n';
import { EditorialPhoto } from './EditorialPhoto';

interface PublicHomeProps {
  lang: Language;
  shortlist: string[];
  onToggleShortlist: (slug: string) => void;
  onNavigatePage: (page: string, slug?: string) => void;
  onStartApply: (programmeSlug?: string) => void;
  onOpenSearch: () => void;
}

export function PublicHome({
  lang,
  shortlist,
  onToggleShortlist,
  onNavigatePage,
  onStartApply,
  onOpenSearch,
}: PublicHomeProps) {
  const t = COPY[lang];
  const featuredProgrammes = PROGRAMMES.filter((p) => p.featured).slice(0, 6);
  const featuredSchools = SCHOOLS.filter((s) => s.heroPhoto).slice(0, 4);
  const leadNews = NEWS_ARTICLES[0];
  const secondaryNews = NEWS_ARTICLES.slice(1, 4);

  return (
    <div className="w-full">
      {/* HERO — Photo-led editorial anchor (Desktop 21:9, Mobile 4:5 crop with measured scrim) */}
      <section className="relative w-full overflow-hidden bg-[#141312]">
        <div className="relative aspect-[4/5] sm:aspect-[16/10] lg:aspect-[21/9] w-full max-h-[680px]">
          <img
            src={EDITORIAL_PHOTOS.campusHero.src}
            alt={EDITORIAL_PHOTOS.campusHero.alt}
            referrerPolicy="no-referrer"
            loading="eager"
            decoding="sync"
            className="h-full w-full object-cover object-left sm:object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15" />
          <div className="absolute inset-0 mx-auto flex max-w-[1280px] flex-col justify-end px-4 pb-8 sm:px-6 sm:pb-12 lg:px-8 lg:pb-14">
            <p className="text-xs font-medium tracking-wide text-white/85">
              Lot 13, Persiaran Kewajipan, USJ 1, Subang Jaya · {INSTITUTION_PROFILE.iptsRef} · MQA &amp; ISO Certified
            </p>
            <h1 className="mt-2.5 max-w-3xl font-serif text-3xl font-normal leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[54px]">
              {t.heroHeadline}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
              {t.heroSub}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigatePage('programmes')}
                className="inline-flex min-h-[44px] items-center gap-2 bg-[#9E1B32] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#7F1528] whitespace-nowrap shrink-0"
              >
                <span>{t.exploreProgrammes}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onStartApply()}
                className="inline-flex min-h-[44px] items-center gap-2 border border-white/60 bg-black/25 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-xs transition-colors hover:bg-white hover:text-[#141312] whitespace-nowrap shrink-0"
              >
                {t.applyNow}
              </button>
              <button
                type="button"
                onClick={onOpenSearch}
                className="hidden sm:inline-flex min-h-[44px] items-center gap-2 px-3 py-2 text-sm text-white/85 hover:text-white whitespace-nowrap shrink-0"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>{lang === 'ms' ? 'Carian pantas (⌘K)' : 'Quick search (⌘K)'}</span>
              </button>
            </div>
          </div>
        </div>
        <div className="mx-auto max-w-[1280px] px-4 py-2 sm:px-6 lg:px-8">
          <p className="text-xs italic text-white/70 truncate">
            {EDITORIAL_PHOTOS.campusHero.caption}
          </p>
        </div>
      </section>

      {/* INSTITUTIONAL PROOF LEDGER — Tabular figures, zero pill enclosures */}
      <section
        aria-label={lang === 'ms' ? 'Fakta utama institusi' : 'Institutional facts'}
        className="border-b border-[#E5E2DC] bg-white"
      >
        <div className="mx-auto grid max-w-[1280px] grid-cols-2 divide-x divide-y divide-[#E5E2DC] sm:grid-cols-4 sm:divide-y-0">
          <div className="px-4 py-5 sm:px-6 lg:px-8">
            <p className="font-mono text-2xl font-medium tabular-nums text-[#141312] sm:text-3xl">
              3,276
            </p>
            <p className="mt-1 text-xs text-[#5C5852]">
              {lang === 'ms' ? 'Pelajar (48.9% tempatan · 51.1% antarabangsa)' : 'Enrolled students (48.9% local · 51.1% intl)'}
            </p>
          </div>
          <div className="px-4 py-5 sm:px-6 lg:px-8">
            <p className="font-mono text-2xl font-medium tabular-nums text-[#141312] sm:text-3xl">
              62
            </p>
            <p className="mt-1 text-xs text-[#5C5852]">
              {lang === 'ms' ? 'Program dari Asasi hingga PhD' : 'Programmes from Foundation to PhD'}
            </p>
          </div>
          <div className="px-4 py-5 sm:px-6 lg:px-8">
            <p className="font-mono text-2xl font-medium tabular-nums text-[#141312] sm:text-3xl">
              95%
            </p>
            <p className="mt-1 text-xs text-[#5C5852]">
              {lang === 'ms' ? 'Kebolehpasaran graduan dalam 6 bulan' : 'Graduate employment within 6 months'}
            </p>
          </div>
          <div className="px-4 py-5 sm:px-6 lg:px-8">
            <p className="font-mono text-2xl font-medium tabular-nums text-[#141312] sm:text-3xl">
              Top 5
            </p>
            <p className="mt-1 text-xs text-[#5C5852]">
              {lang === 'ms' ? 'Universiti Swasta Malaysia · THE Impact SDG 4 (2024)' : 'Private University in Malaysia · 2024 THE Impact SDG 4'}
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 1: DATA-LED FEATURED PROGRAMMES */}
      <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E5E2DC] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-[#9E1B32]">
              {lang === 'ms' ? '01. Katalog Program Berasaskan Data' : '01. Data-First Programme Catalogue'}
            </p>
            <h2 className="mt-1.5 font-serif text-2xl font-normal text-[#141312] sm:text-3xl">
              {lang === 'ms' ? 'Bandingkan yuran, tempoh dan kemasukan tanpa fail PDF.' : 'Compare tuition, intakes, and entry routes without digging through PDFs.'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigatePage('programmes')}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#9E1B32] hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>{lang === 'ms' ? 'Lihat semua 62 program' : 'View all 62 programmes'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-2 divide-y divide-[#E5E2DC]">
          {featuredProgrammes.map((prog) => {
            const school = SCHOOLS.find((s) => s.slug === prog.schoolSlug);
            const saved = shortlist.includes(prog.slug);
            return (
              <div
                key={prog.slug}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between hover:bg-white/70 transition-colors px-2 -mx-2"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5C5852]">
                    <span>{prog.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{school?.shortName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{prog.duration}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigatePage('programme', prog.slug)}
                    className="mt-1 text-left text-base font-semibold text-[#141312] hover:text-[#9E1B32] transition-colors"
                  >
                    {prog.title}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="text-left sm:text-right font-mono text-xs tabular-nums">
                    <p className="font-medium text-[#141312]">
                      {formatCurrencyMYR(prog.feeMyrPerYear, lang)} / yr
                    </p>
                    <p className="text-[#5C5852]">
                      {formatCurrencyUSD(prog.feeUsdPerYear, lang)} / yr (Intl)
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleShortlist(prog.slug)}
                      aria-label={saved ? `Remove ${prog.title} from shortlist` : `Save ${prog.title} to shortlist`}
                      className={`inline-flex h-11 w-11 items-center justify-center border transition-colors ${
                        saved
                          ? 'border-[#9E1B32] bg-[#FDF2F4] text-[#9E1B32]'
                          : 'border-[#E5E2DC] bg-white text-[#5C5852] hover:border-[#141312] hover:text-[#141312]'
                      }`}
                    >
                      {saved ? (
                        <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Bookmark className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigatePage('programme', prog.slug)}
                      className="inline-flex min-h-[44px] items-center border border-[#141312] px-4 text-xs font-medium text-[#141312] hover:bg-[#141312] hover:text-white transition-colors whitespace-nowrap"
                    >
                      {lang === 'ms' ? 'Butiran' : 'Details'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* FULL-BLEED DOCUMENTARY BAND 1 — Studios & Clinical Practice */}
      <section className="mx-auto max-w-[1280px] px-4 pb-12 sm:px-6 lg:px-8 lg:pb-16">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-[#9E1B32]">
              {lang === 'ms' ? '02. Lapan Sekolah Akademik' : '02. Eight Specialist Schools'}
            </p>
            <h2 className="mt-1.5 font-serif text-2xl font-normal text-[#141312] sm:text-3xl">
              {lang === 'ms' ? 'Studio sebenar, dapur latihan dan makmal klinikal.' : 'Working studios, training kitchens, and clinical benches.'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigatePage('schools')}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#9E1B32] hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>{lang === 'ms' ? 'Semua 8 sekolah' : 'All 8 schools'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
          {featuredSchools.map((school) => {
            const progCount = PROGRAMMES.filter((p) => p.schoolSlug === school.slug).length;
            return (
              <article key={school.slug} className="group flex flex-col">
                <EditorialPhoto
                  src={school.heroPhoto}
                  alt={school.heroAlt}
                  caption={school.heroCaption}
                  placeholderBrief={school.placeholderBrief}
                  ratio="4:3"
                />
                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigatePage('school', school.slug)}
                    className="text-left font-serif text-xl text-[#141312] group-hover:text-[#9E1B32] transition-colors"
                  >
                    {lang === 'ms' ? school.nameMs : school.name}
                  </button>
                  <span className="font-mono text-xs tabular-nums text-[#5C5852] whitespace-nowrap shrink-0">
                    {progCount} {lang === 'ms' ? 'program' : 'programmes'}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-[#5C5852] leading-relaxed hidden sm:block">
                  {lang === 'ms' ? school.summaryMs : school.summary}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* STANDALONE USJ 1 CAMPUS & INSTITUTIONAL HERITAGE (Real 3:4 Building Portrait) */}
      <section className="border-t border-[#E5E2DC] bg-[#F5F3EE]">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-[#9E1B32]">
              {lang === 'ms'
                ? 'Kampus Berdiri Sendiri USJ 1 · Sejak 1998'
                : 'Standalone USJ 1 Campus · Heritage Since 1998'}
            </p>
            <h2 className="mt-2 font-serif text-2xl font-normal leading-tight text-[#141312] sm:text-4xl">
              {INSTITUTION_PROFILE.motto}.{' '}
              <span className="text-[#5C5852]">{INSTITUTION_PROFILE.tagline}</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#5C5852] sm:text-base">
              {lang === 'ms'
                ? 'Diasaskan pada 1998 sebagai Alif Creative Academy dan dinaik taraf kepada ALFA University College oleh KPT pada 2021, kampus berdiri sendiri kami di Lot 13, Persiaran Kewajipan, USJ 1 menyatukan 8 sekolah akademik, 4 pusat khusus, 4 makmal Apple iMac dan The ALFA Kitchen.'
                : 'Founded in 1998 as Alif Creative Academy and upgraded to University College status by MOHE in 2021, our standalone campus at Lot 13, Persiaran Kewajipan, USJ 1 unites eight academic schools, four specialized centres, four Apple iMac labs, and The ALFA Kitchen.'}
            </p>

            <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-[#DFDBD3] py-5 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-[#9E1B32]">
                  2024 THE Impact Rankings · SDG 4
                </dt>
                <dd className="mt-1 text-sm text-[#141312]">
                  Top 5 Private Universities &amp; Top 13 Overall in Malaysia for Quality Education
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-[#9E1B32]">
                  {lang === 'ms' ? 'Pengiktirafan Antarabangsa' : 'Global & Statutory Recognition'}
                </dt>
                <dd className="mt-1 text-sm text-[#141312]">
                  MQA ({INSTITUTION_PROFILE.iptsRef}), ISO Certified (2015), LAM &amp; CSCSE (China MOE)
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-[#9E1B32]">
                  {lang === 'ms' ? 'Nilai Teras RAISE' : 'RAISE Shared Values'}
                </dt>
                <dd className="mt-1 text-sm text-[#141312]">
                  Respect · Adaptability · Integrity · Service · Empathy
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-[#9E1B32]">
                  {lang === 'ms' ? 'Akses Pengangkutan' : 'Subang Jaya Transit Access'}
                </dt>
                <dd className="mt-1 text-sm text-[#141312]">
                  USJ 7 LRT (Kelana Jaya Line), BRT Sunway Line &amp; LDP / KESAS / Federal Highway
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigatePage('about')}
                className="inline-flex min-h-[44px] items-center gap-2 bg-[#141312] px-5 text-sm font-medium text-white hover:bg-[#2A2927]"
              >
                <span>{lang === 'ms' ? 'Sejarah, Kepimpinan & Pengiktirafan' : 'Heritage, Leadership & Rankings'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigatePage('contact')}
                className="inline-flex min-h-[44px] items-center border border-[#141312] bg-white px-5 text-sm font-medium text-[#141312] hover:bg-[#141312] hover:text-white"
              >
                {lang === 'ms' ? 'Lawat Kampus USJ 1' : 'Visit USJ 1 Campus'}
              </button>
            </div>
          </div>

          <figure className="lg:col-span-5">
            <div className="overflow-hidden border border-[#DDD8CE] bg-[#EAE6DE] aspect-[3/4] max-w-md mx-auto lg:max-w-none">
              <img
                src={EDITORIAL_PHOTOS.campusBuilding.src}
                alt={EDITORIAL_PHOTOS.campusBuilding.alt}
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <figcaption className="mt-2.5 text-xs italic text-[#5C5852]">
              {EDITORIAL_PHOTOS.campusBuilding.caption}
            </figcaption>
          </figure>
        </div>
      </section>

      {/* FULL-BLEED DOCUMENTARY BAND 2 — Convocation & Attributable Student Quote */}
      <section className="border-y border-[#E5E2DC] bg-white">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <EditorialPhoto
            src={EDITORIAL_PHOTOS.convocationHall.src}
            alt={EDITORIAL_PHOTOS.convocationHall.alt}
            caption={EDITORIAL_PHOTOS.convocationHall.caption}
            ratio="band"
          />

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <blockquote className="font-serif text-xl italic leading-relaxed text-[#141312] sm:text-2xl">
                “I applied from Lagos on my phone, tracked my EMGS eVAL stage without waiting on email replies, and finished my pharmacy compounding placement in Subang Jaya with zero lost paperwork.”
              </blockquote>
              <p className="mt-3 text-xs text-[#5C5852]">
                Amina Bello Yusuf · Diploma in Pharmacy Graduate (Synthetic Cohort Profile, Release-Cleared Set)
              </p>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <button
                type="button"
                onClick={() => onNavigatePage('admissions')}
                className="inline-flex min-h-[44px] items-center gap-2 border border-[#141312] px-5 py-2.5 text-sm font-medium text-[#141312] hover:bg-[#141312] hover:text-white transition-colors"
              >
                <span>{lang === 'ms' ? 'Panduan Kemasukan & EMGS' : 'Admissions & EMGS Guide'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: 3-TIER EDITORIAL NEWS FRONT PAGE */}
      <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col justify-between gap-3 border-b border-[#E5E2DC] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-[#9E1B32]">
              {lang === 'ms'
                ? `03. Berita & Rekod Institusi (${NEWS_ARTICLES.length} Artikel)`
                : `03. Institutional News & Archive (${NEWS_ARTICLES.length} Articles)`}
            </p>
            <h2 className="mt-1.5 font-serif text-2xl font-normal text-[#141312] sm:text-3xl">
              {lang === 'ms' ? 'Terkini dari kampus USJ 1' : 'Latest from the USJ 1 campus'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigatePage('news')}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#9E1B32] hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>
              {lang === 'ms'
                ? `Arkib penuh (${NEWS_ARTICLES.length})`
                : `Full archive (${NEWS_ARTICLES.length})`}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Tier 1: Lead Story */}
          <article className="lg:col-span-7">
            <EditorialPhoto
              src={leadNews.image}
              alt={leadNews.imageAlt}
              caption={leadNews.imageCaption}
              ratio="16:9"
            />
            <div className="mt-3 flex items-center gap-2 text-xs text-[#5C5852]">
              <span>{leadNews.category}</span>
              <span aria-hidden="true">·</span>
              <span>{formatMalaysianDate(leadNews.date, lang)}</span>
              {leadNews.readTime && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{leadNews.readTime}</span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => onNavigatePage('article', leadNews.slug)}
              className="mt-1.5 text-left font-serif text-2xl text-[#141312] hover:text-[#9E1B32] transition-colors"
            >
              {leadNews.title}
            </button>
            <p className="mt-2 text-sm leading-relaxed text-[#5C5852]">
              {leadNews.excerpt}
            </p>
          </article>

          {/* Tier 2: Secondary Features */}
          <div className="lg:col-span-5 divide-y divide-[#E5E2DC] border-t border-[#E5E2DC] lg:border-t-0">
            {secondaryNews.map((item) => (
              <article key={item.slug} className="py-5 first:pt-0">
                <div className="flex items-center gap-2 text-xs text-[#5C5852]">
                  <span>{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatMalaysianDate(item.date, lang)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigatePage('article', item.slug)}
                  className="mt-1 text-left text-base font-semibold text-[#141312] hover:text-[#9E1B32] transition-colors"
                >
                  {item.title}
                </button>
                <p className="mt-1 text-sm text-[#5C5852] line-clamp-2">{item.excerpt}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
