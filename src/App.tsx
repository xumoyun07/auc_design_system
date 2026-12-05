import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { Menu, Search, X } from 'lucide-react';
import {
  COPY,
  getInitialLanguage,
  LANG_STORAGE_KEY,
  type Language,
} from './data/i18n';
import {
  INSTITUTION_PROFILE,
  OFFICIAL_BRAND_ASSETS,
  PROGRAMMES,
} from './data/programmes';
import { ALL_SCREENS_134, type RoleId } from './data/platformData';
import { resolvePublicRoute } from './utils/routes';
import {
  initAuthListener,
  loadShortlist,
  persistShortlist,
  persistUserPreferences,
  signInWithGoogleWorkspace,
  signOutAccount,
  testFirestoreConnection,
} from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CommandPalette } from './components/CommandPalette';
import { PublicHome } from './components/PublicHome';
import { ProgrammeDetail, ProgrammesIndex } from './components/ProgrammesView';
import {
  AboutView,
  AccessibilityAndMobileView,
  AdmissionsView,
  ArticleDetailView,
  CampusLifeView,
  ContactView,
  FeesView,
  LanguageCentreView,
  LegacyUrlMapView,
  NewsIndexView,
  NotFoundView,
  PrivacyNoticeView,
  PublicAgentsView,
  ResearchView,
  SchoolDetailView,
  SchoolsIndexView,
} from './components/PublicSubpages';
import { PlatformPortal } from './components/PlatformPortal';

type AppMode = 'public' | 'portal';

function readInitialRoute(): {
  mode: AppMode;
  page: string;
  slug?: string;
  tab?: string;
  portalRole: RoleId;
  portalScreen: string;
} {
  if (typeof window === 'undefined') {
    return { mode: 'public', page: 'home', portalRole: 'applicant', portalScreen: 'A05' };
  }
  const params = new URLSearchParams(window.location.search);
  const view = params.get('view');
  const screen = params.get('screen') || 'A05';
  const queryPage = params.get('page');
  const slug = params.get('slug') || undefined;
  const tab = params.get('tab') || undefined;

  if (view === 'portal') {
    const spec = ALL_SCREENS_134.find((s) => s.id === screen);
    const portalRole: RoleId = spec && spec.role !== 'shared' ? spec.role : 'applicant';
    return { mode: 'portal', page: 'home', portalRole, portalScreen: screen };
  }
  if (queryPage) {
    return { mode: 'public', page: queryPage, slug, tab, portalRole: 'applicant', portalScreen: 'A05' };
  }
  const pathname = window.location.pathname;
  if (pathname && pathname !== '/') {
    const resolved = resolvePublicRoute(pathname);
    if (resolved.status === 200) {
      return {
        mode: 'public',
        page: resolved.page,
        slug: resolved.slug,
        tab: resolved.tab,
        portalRole: 'applicant',
        portalScreen: 'A05',
      };
    }
    return { mode: 'public', page: 'not-found', portalRole: 'applicant', portalScreen: 'A05' };
  }
  return { mode: 'public', page: 'home', slug, tab, portalRole: 'applicant', portalScreen: 'A05' };
}

export default function App() {
  const initial = readInitialRoute();
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [mode, setMode] = useState<AppMode>(initial.mode);
  const [page, setPage] = useState<string>(initial.page);
  const [slug, setSlug] = useState<string | undefined>(initial.slug);
  const [tab, setTab] = useState<string | undefined>(initial.tab);
  const [portalRole, setPortalRole] = useState<RoleId>(initial.portalRole);
  const [portalScreen, setPortalScreen] = useState<string>(initial.portalScreen);
  const [applyProgSlug, setApplyProgSlug] = useState<string | undefined>(undefined);

  const [shortlist, setShortlist] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('auc_one_shortlist');
      return saved ? JSON.parse(saved) : ['diploma-in-pharmacy', 'bachelor-of-software-engineering-hons'];
    } catch {
      return ['diploma-in-pharmacy', 'bachelor-of-software-engineering-hons'];
    }
  });

  const [cmdOpen, setCmdOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [workspaceToken, setWorkspaceToken] = useState<string | null>(null);

  const t = COPY[lang];

  // Sync URL query params cleanly without page reload
  const pushUrl = useCallback((next: Record<string, string | undefined>) => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) {
      if (v) params.set(k, v);
    }
    const qs = params.toString();
    window.history.replaceState({}, '', qs ? `/?${qs}` : '/');
  }, []);

  // Auth & Firestore initialization
  useEffect(() => {
    void testFirestoreConnection();
    const unsub = initAuthListener((authUser, token) => {
      setUser(authUser);
      setWorkspaceToken(token);
      if (authUser) {
        loadShortlist(authUser.uid)
          .then((saved) => {
            if (saved.length > 0) setShortlist(saved);
          })
          .catch(() => {
            // fallback to local shortlist cleanly
          });
      }
    });
    return () => unsub();
  }, []);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLanguageChange = (nextLang: Language) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // ignore
    }
    if (user) {
      void persistUserPreferences({
        uid: user.uid,
        displayName: user.displayName || user.email || 'AUC User',
        language: nextLang,
        marketingConsent: false,
      }).catch(() => {});
    }
  };

  const handleToggleShortlist = (progSlug: string) => {
    setShortlist((prev) => {
      const next = prev.includes(progSlug)
        ? prev.filter((s) => s !== progSlug)
        : [...prev, progSlug].slice(0, 10);
      try {
        window.localStorage.setItem('auc_one_shortlist', JSON.stringify(next));
      } catch {
        // ignore
      }
      if (user) {
        void persistShortlist(user.uid, next).catch(() => {});
      }
      return next;
    });
  };

  const navigatePublic = (nextPage: string, nextSlug?: string, nextTab?: string) => {
    setMode('public');
    setPage(nextPage);
    setSlug(nextSlug);
    setTab(nextTab);
    setMobileMenuOpen(false);
    pushUrl({
      page: nextPage === 'home' ? undefined : nextPage,
      slug: nextSlug,
      tab: nextTab,
      lang: lang === 'ms' ? 'ms' : undefined,
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openPortal = (targetScreen = 'A02', targetRole?: RoleId, progSlug?: string) => {
    const spec = ALL_SCREENS_134.find((s) => s.id === targetScreen);
    const resolvedRole: RoleId =
      targetRole || (spec && spec.role !== 'shared' ? spec.role : 'applicant');
    setPortalRole(resolvedRole);
    setPortalScreen(targetScreen);
    setApplyProgSlug(progSlug);
    setMode('portal');
    setMobileMenuOpen(false);
    pushUrl({ view: 'portal', screen: targetScreen });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSignIn = async () => {
    const { user: signedUser, accessToken } = await signInWithGoogleWorkspace();
    setUser(signedUser);
    setWorkspaceToken(accessToken);
  };

  const handleSignOut = async () => {
    await signOutAccount();
    setUser(null);
    setWorkspaceToken(null);
  };

  const selectedProgramme = slug
    ? PROGRAMMES.find((p) => p.slug === slug) ?? PROGRAMMES[0]
    : PROGRAMMES[0];

  return (
    <ErrorBoundary onReset={() => navigatePublic('home')}>
      <div className="min-h-screen bg-[#FAF9F7] text-[#141312]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[#9E1B32] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
        >
          Skip to main content
        </a>

        {mode === 'portal' ? (
          <div id="main-content">
            <PlatformPortal
              key={`${portalRole}-${portalScreen}-${applyProgSlug || ''}`}
              lang={lang}
              initialRole={portalRole}
              initialScreen={portalScreen}
              initialProgrammeSlug={applyProgSlug}
              user={user}
              workspaceToken={workspaceToken}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onExitToPublic={() => navigatePublic('home')}
              onOpenCommandPalette={() => setCmdOpen(true)}
            />
          </div>
        ) : (
          <>
            {/* DESKTOP QUIET INSTITUTIONAL UTILITY STRIP (hidden on mobile to keep sticky header <15%) */}
            <div className="hidden border-b border-[#ECE8E1] bg-[#F5F3EE] lg:block">
              <div className="mx-auto flex h-9 max-w-[1280px] items-center justify-between px-8 text-xs text-[#5C5852]">
                <div className="flex items-center gap-5">
                  <button type="button" onClick={() => navigatePublic('research')} className="hover:text-[#141312]">
                    {t.subNav.research}
                  </button>
                  <button type="button" onClick={() => navigatePublic('campus-life')} className="hover:text-[#141312]">
                    {t.subNav.campusLife}
                  </button>
                  <button type="button" onClick={() => navigatePublic('language-centre')} className="hover:text-[#141312]">
                    {t.subNav.pilc}
                  </button>
                  <button type="button" onClick={() => navigatePublic('about')} className="hover:text-[#141312]">
                    {t.subNav.about}
                  </button>
                  <button type="button" onClick={() => navigatePublic('agents')} className="hover:text-[#141312]">
                    {t.subNav.agents}
                  </button>
                  <button type="button" onClick={() => navigatePublic('contact')} className="hover:text-[#141312]">
                    {t.subNav.contact}
                  </button>
                </div>

                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setCmdOpen(true)}
                    className="inline-flex items-center gap-1.5 text-[#5C5852] hover:text-[#141312]"
                  >
                    <Search className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.subNav.search} (⌘K)</span>
                  </button>
                  <span aria-hidden="true" className="text-[#D8D3CA]">|</span>
                  <div role="group" aria-label="Language" className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleLanguageChange('en')}
                      className={lang === 'en' ? 'font-semibold text-[#9E1B32]' : 'hover:text-[#141312]'}
                    >
                      EN
                    </button>
                    <span>/</span>
                    <button
                      type="button"
                      onClick={() => handleLanguageChange('ms')}
                      className={lang === 'ms' ? 'font-semibold text-[#9E1B32]' : 'hover:text-[#141312]'}
                    >
                      BM
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* STRICT 3-ZONE TOP HEADER BAR (Brand — 5 Primary Links — Single Portal CTA) */}
            <header className="sticky top-0 z-30 border-b border-[#E6E2DA] bg-[#FAF9F7]/95 backdrop-blur-sm">
              <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:gap-8 lg:px-8">
                {/* Zone 1: Official ALFA University College Brand Mark */}
                <button
                  type="button"
                  onClick={() => navigatePublic('home')}
                  aria-label={t.brandName}
                  className="flex min-w-0 shrink-0 items-center gap-2.5 whitespace-nowrap text-left"
                >
                  <span className="inline-flex shrink-0 items-center bg-[#141312] px-2.5 py-1.5">
                    <img
                      src={OFFICIAL_BRAND_ASSETS.logoWhiteWeb}
                      alt="ALFA University College"
                      className="h-7 w-auto sm:h-8"
                    />
                  </span>
                  <span className="hidden border-l border-[#D8D3CA] pl-2.5 text-xs font-medium tracking-wide text-[#5C5852] xl:inline">
                    {INSTITUTION_PROFILE.motto}
                  </span>
                </button>

                {/* Zone 2: 5 Primary Editorial Links (Desktop) */}
                <nav
                  aria-label="Primary"
                  className="hidden items-center gap-7 lg:flex"
                >
                  {(
                    [
                      { id: 'programmes', label: t.nav.programmes },
                      { id: 'schools', label: t.nav.schools },
                      { id: 'admissions', label: t.nav.admissions },
                      { id: 'fees', label: t.nav.fees },
                      { id: 'news', label: t.nav.news },
                    ] as const
                  ).map((item) => {
                    const active =
                      page === item.id ||
                      (item.id === 'programmes' && page === 'programme') ||
                      (item.id === 'schools' && page === 'school') ||
                      (item.id === 'news' && page === 'article');
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigatePublic(item.id)}
                        className={`shrink-0 whitespace-nowrap py-2 text-sm transition-colors ${
                          active
                            ? 'border-b-2 border-[#9E1B32] font-medium text-[#9E1B32]'
                            : 'text-[#141312] hover:text-[#9E1B32]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </nav>

                {/* Zone 3: Single Primary Portal CTA + Mobile Drawer Trigger */}
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openPortal('A02', 'applicant')}
                    className="inline-flex min-h-[44px] shrink-0 whitespace-nowrap items-center bg-[#9E1B32] px-3 text-xs font-medium text-white hover:bg-[#7F1528] sm:px-4 sm:text-sm"
                  >
                    <span className="sm:hidden">AUC One</span>
                    <span className="hidden sm:inline">{t.nav.portal}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen((v) => !v)}
                    aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                    aria-expanded={mobileMenuOpen}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[#D8D3CA] bg-white text-[#141312] lg:hidden"
                  >
                    {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* Composed Mobile Navigation Drawer */}
              {mobileMenuOpen && (
                <div className="border-t border-[#E6E2DA] bg-white px-4 py-5 lg:hidden">
                  <div className="flex items-center justify-between gap-3 border-b border-[#ECE8E1] pb-4">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setCmdOpen(true);
                      }}
                      className="inline-flex min-h-[44px] flex-1 items-center gap-2 border border-[#D8D3CA] px-3 text-sm text-[#5C5852]"
                    >
                      <Search className="h-4 w-4" aria-hidden="true" />
                      <span>{t.subNav.search}</span>
                    </button>
                    <div className="flex border border-[#D8D3CA]">
                      <button
                        type="button"
                        onClick={() => handleLanguageChange('en')}
                        className={`min-h-[44px] px-3 text-xs font-medium ${
                          lang === 'en' ? 'bg-[#9E1B32] text-white' : 'text-[#141312]'
                        }`}
                      >
                        EN
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLanguageChange('ms')}
                        className={`min-h-[44px] px-3 text-xs font-medium ${
                          lang === 'ms' ? 'bg-[#9E1B32] text-white' : 'text-[#141312]'
                        }`}
                      >
                        BM
                      </button>
                    </div>
                  </div>
                  <nav aria-label="Mobile navigation" className="mt-4 grid grid-cols-2 gap-2">
                    {[
                      { id: 'programmes', label: t.nav.programmes },
                      { id: 'schools', label: t.nav.schools },
                      { id: 'admissions', label: t.nav.admissions },
                      { id: 'fees', label: t.nav.fees },
                      { id: 'news', label: t.nav.news },
                      { id: 'research', label: t.subNav.research },
                      { id: 'campus-life', label: t.subNav.campusLife },
                      { id: 'language-centre', label: t.subNav.pilc },
                      { id: 'about', label: t.subNav.about },
                      { id: 'agents', label: t.subNav.agents },
                      { id: 'contact', label: t.subNav.contact },
                      { id: 'url-map', label: t.subNav.urlMap },
                    ].map((link) => (
                      <button
                        key={link.id}
                        type="button"
                        onClick={() => navigatePublic(link.id)}
                        className="min-h-[44px] border border-[#ECE8E1] bg-[#FAF9F7] px-3 text-left text-sm font-medium text-[#141312]"
                      >
                        {link.label}
                      </button>
                    ))}
                  </nav>
                </div>
              )}
            </header>

            {/* MAIN PUBLIC CONTENT ROUTER */}
            <main id="main-content" className="min-h-[70vh]">
              {page === 'home' && (
                <PublicHome
                  lang={lang}
                  shortlist={shortlist}
                  onToggleShortlist={handleToggleShortlist}
                  onNavigatePage={(p, s) => navigatePublic(p, s)}
                  onStartApply={(progSlug) => openPortal('A05', 'applicant', progSlug)}
                  onOpenSearch={() => setCmdOpen(true)}
                />
              )}
              {page === 'programmes' && (
                <ProgrammesIndex
                  lang={lang}
                  shortlist={shortlist}
                  onToggleShortlist={handleToggleShortlist}
                  onSelectProgramme={(s) => navigatePublic('programme', s)}
                  onStartApply={(s) => openPortal('A05', 'applicant', s)}
                />
              )}
              {page === 'programme' && (
                <ProgrammeDetail
                  programme={selectedProgramme}
                  lang={lang}
                  isShortlisted={shortlist.includes(selectedProgramme.slug)}
                  onToggleShortlist={handleToggleShortlist}
                  onBack={() => navigatePublic('programmes')}
                  onSelectSchool={(s) => navigatePublic('school', s)}
                  onStartApply={(s) => openPortal('A05', 'applicant', s)}
                />
              )}
              {page === 'schools' && (
                <SchoolsIndexView lang={lang} onNavigatePage={navigatePublic} />
              )}
              {page === 'school' && (
                <SchoolDetailView
                  slug={slug || 'visual-communication'}
                  lang={lang}
                  onNavigatePage={navigatePublic}
                  onStartApply={(s) => openPortal('A05', 'applicant', s)}
                />
              )}
              {page === 'admissions' && (
                <AdmissionsView
                  lang={lang}
                  initialTab={tab}
                  onStartApply={(s) => openPortal('A05', 'applicant', s)}
                  onNavigatePage={navigatePublic}
                />
              )}
              {page === 'fees' && (
                <FeesView
                  lang={lang}
                  initialTab={tab}
                  onOpenPortal={(scr) => openPortal(scr || 'S08', 'student')}
                  onNavigatePage={navigatePublic}
                />
              )}
              {page === 'news' && (
                <NewsIndexView lang={lang} onNavigatePage={navigatePublic} />
              )}
              {page === 'article' && (
                <ArticleDetailView
                  slug={slug || 'auc-one-unified-platform-launch-2026'}
                  lang={lang}
                  onNavigatePage={navigatePublic}
                />
              )}
              {page === 'research' && <ResearchView lang={lang} />}
              {page === 'campus-life' && (
                <CampusLifeView
                  lang={lang}
                  onOpenPortal={(scr) => openPortal(scr || 'S15', 'student')}
                />
              )}
              {page === 'language-centre' && (
                <LanguageCentreView
                  lang={lang}
                  onStartApply={(s) => openPortal('A05', 'applicant', s)}
                />
              )}
              {page === 'about' && (
                <AboutView lang={lang} onNavigatePage={navigatePublic} />
              )}
              {page === 'agents' && (
                <PublicAgentsView
                  lang={lang}
                  currentUid={user?.uid}
                  onOpenPortal={(scr) => openPortal(scr || 'G02', 'agent')}
                />
              )}
              {page === 'contact' && <ContactView currentUid={user?.uid} />}
              {page === 'privacy' && <PrivacyNoticeView />}
              {page === 'accessibility' && <AccessibilityAndMobileView />}
              {page === 'url-map' && <LegacyUrlMapView onNavigatePage={navigatePublic} />}
              {page === 'search' && (
                <ProgrammesIndex
                  lang={lang}
                  shortlist={shortlist}
                  onToggleShortlist={handleToggleShortlist}
                  onSelectProgramme={(s) => navigatePublic('programme', s)}
                  onStartApply={(s) => openPortal('A05', 'applicant', s)}
                />
              )}
              {![
                'home',
                'programmes',
                'programme',
                'schools',
                'school',
                'admissions',
                'fees',
                'news',
                'article',
                'research',
                'campus-life',
                'language-centre',
                'about',
                'agents',
                'contact',
                'privacy',
                'accessibility',
                'url-map',
                'search',
              ].includes(page) && <NotFoundView onNavigatePage={navigatePublic} />}
            </main>

            {/* INSTITUTIONAL FOOTER */}
            <footer className="mt-16 border-t border-[#D8D3CA] bg-[#141312] text-[#E6E2DA]">
              <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
                <div>
                  <img
                    src={OFFICIAL_BRAND_ASSETS.logoWhiteWeb}
                    alt="ALFA University College"
                    className="h-11 w-auto"
                  />
                  <p className="mt-3 text-xs font-medium text-white">
                    {INSTITUTION_PROFILE.motto} · {INSTITUTION_PROFILE.tagline}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#B4AEA6]">
                    {INSTITUTION_PROFILE.address}
                  </p>
                  <p className="mt-1.5 text-xs text-[#B4AEA6]">
                    Tel: {INSTITUTION_PROFILE.tel} · Fax: {INSTITUTION_PROFILE.fax} · {INSTITUTION_PROFILE.email}
                  </p>
                  <p className="mt-1.5 text-[11px] text-[#9A948C]">
                    {INSTITUTION_PROFILE.iptsRef} · MQA &amp; ISO Certified (since 2015)
                  </p>
                  <p className="mt-4 text-[11px] leading-relaxed text-[#8E8880]">
                    {t.pdpaNotice}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                    Study at ALFA
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs text-[#C6C0B8]">
                    <li><button type="button" onClick={() => navigatePublic('programmes')} className="hover:text-white">All 62 Programmes</button></li>
                    <li><button type="button" onClick={() => navigatePublic('schools')} className="hover:text-white">8 Specialist Schools</button></li>
                    <li><button type="button" onClick={() => navigatePublic('admissions')} className="hover:text-white">Local &amp; International Admissions</button></li>
                    <li><button type="button" onClick={() => navigatePublic('fees')} className="hover:text-white">Fees &amp; Billplz Guide</button></li>
                    <li><button type="button" onClick={() => navigatePublic('language-centre')} className="hover:text-white">Language Centre (PILC)</button></li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                    Institution &amp; Governance
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs text-[#C6C0B8]">
                    <li><button type="button" onClick={() => navigatePublic('about')} className="hover:text-white">About &amp; Public Policies</button></li>
                    <li><button type="button" onClick={() => navigatePublic('research')} className="hover:text-white">Research Hub</button></li>
                    <li><button type="button" onClick={() => navigatePublic('campus-life')} className="hover:text-white">Campus Life &amp; Hostel</button></li>
                    <li><button type="button" onClick={() => navigatePublic('agents')} className="hover:text-white">Become an Agent (Referral Only)</button></li>
                    <li><button type="button" onClick={() => navigatePublic('contact')} className="hover:text-white">Contact &amp; USJ 1 Map</button></li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                    AUC One Platform &amp; Compliance
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs text-[#C6C0B8]">
                    <li><button type="button" onClick={() => openPortal('A05', 'applicant')} className="hover:text-white">Applicant Portal (Journey F1)</button></li>
                    <li><button type="button" onClick={() => openPortal('S01', 'student')} className="hover:text-white">Student &amp; Staff Portal (11 Roles)</button></li>
                    <li><button type="button" onClick={() => navigatePublic('url-map')} className="hover:text-white">212 Legacy URL Migration Map</button></li>
                    <li><button type="button" onClick={() => navigatePublic('privacy')} className="hover:text-white">PDPA 2010 Privacy Notice</button></li>
                    <li><button type="button" onClick={() => navigatePublic('accessibility')} className="hover:text-white">WCAG 2.2 AA &amp; Mobile Rationales</button></li>
                  </ul>
                </div>
              </div>
              <div className="border-t border-white/10">
                <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-4 py-4 text-[11px] text-[#8E8880] sm:px-6 lg:px-8">
                  <span>© 2026 ALFA University College, Subang Jaya, Malaysia.</span>
                  <span>Billplz Hosted Payments · Cookie-Free Analytics · Bilingual EN / BM</span>
                </div>
              </div>
            </footer>
          </>
        )}

        {/* GLOBAL COMMAND PALETTE (⌘K) */}
        <CommandPalette
          open={cmdOpen}
          onClose={() => setCmdOpen(false)}
          lang={lang}
          onSelectProgramme={(s) => {
            setCmdOpen(false);
            navigatePublic('programme', s);
          }}
          onSelectSchool={(s) => {
            setCmdOpen(false);
            navigatePublic('school', s);
          }}
          onSelectArticle={(s) => {
            setCmdOpen(false);
            navigatePublic('article', s);
          }}
          onSelectPortalScreen={(r, scr) => {
            setCmdOpen(false);
            openPortal(scr, r);
          }}
        />
      </div>
    </ErrorBoundary>
  );
}
