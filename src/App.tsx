import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import type { AuthUser } from './types/auth';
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
} from './data/catalog';
import type { RoleId } from './data/platformData';
import { buildPublicPath, inferRoleFromScreenId, resolveClientPathname } from './utils/clientRoute';
import { stripBase, withBase } from './utils/basePath';
import type { HomeNewsData, NewsIndexData } from './utils/newsMap';
import type { NewsArticle, Programme } from './data/catalog';
import type { SchoolDetailData } from './utils/catalogMap';
import type { CatalogIndexData } from './server/publicCatalog';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PageFigure } from './components/PageFigure';
import { PortalLogin } from './components/PortalLogin';
import { NavWedgeLines } from './components/NavWedgeLines';
import { NavMobileAccents } from './components/NavMobileAccents';
import { PublicHome } from './components/PublicHome';
import { ThemeDensityControls } from './components/ThemeDensityControls';
import { useThemeAndDensity } from './utils/theme';

// Route-level lazy chunks + explicit prefetch-on-intent loaders
const loadPlatformPortal = () =>
  import('./components/PlatformPortal').then((m) => ({ default: m.PlatformPortal }));
const loadProgrammesView = () => import('./components/ProgrammesView');
const loadPublicSubpages = () => import('./components/PublicSubpages');
const loadNewsViews = () => import('./components/NewsViews');
const loadLegacyUrlMapView = () =>
  import('./components/LegacyUrlMapView').then((m) => ({ default: m.LegacyUrlMapView }));
const loadDesignSystemView = () =>
  import('./components/DesignSystemView').then((m) => ({ default: m.DesignSystemView }));
const loadCommandPalette = () =>
  import('./components/CommandPalette').then((m) => ({ default: m.CommandPalette }));

const PlatformPortal = lazy(loadPlatformPortal);
const ProgrammesIndex = lazy(() =>
  loadProgrammesView().then((m) => ({ default: m.ProgrammesIndex }))
);
const ProgrammeDetail = lazy(() =>
  loadProgrammesView().then((m) => ({ default: m.ProgrammeDetail }))
);
const SchoolsIndexView = lazy(() =>
  loadPublicSubpages().then((m) => ({ default: m.SchoolsIndexView }))
);
const SchoolDetailView = lazy(() =>
  loadPublicSubpages().then((m) => ({ default: m.SchoolDetailView }))
);
const AdmissionsView = lazy(() =>
  loadPublicSubpages().then((m) => ({ default: m.AdmissionsView }))
);
const FeesView = lazy(() => loadPublicSubpages().then((m) => ({ default: m.FeesView })));
const ResearchView = lazy(() => loadPublicSubpages().then((m) => ({ default: m.ResearchView })));
const CampusLifeView = lazy(() =>
  loadPublicSubpages().then((m) => ({ default: m.CampusLifeView }))
);
const LanguageCentreView = lazy(() =>
  loadPublicSubpages().then((m) => ({ default: m.LanguageCentreView }))
);
const AboutView = lazy(() => loadPublicSubpages().then((m) => ({ default: m.AboutView })));
const PublicAgentsView = lazy(() =>
  loadPublicSubpages().then((m) => ({ default: m.PublicAgentsView }))
);
const ContactView = lazy(() => loadPublicSubpages().then((m) => ({ default: m.ContactView })));
const PrivacyNoticeView = lazy(() =>
  loadPublicSubpages().then((m) => ({ default: m.PrivacyNoticeView }))
);
const AccessibilityAndMobileView = lazy(() =>
  loadPublicSubpages().then((m) => ({ default: m.AccessibilityAndMobileView }))
);
const NotFoundView = lazy(() => loadPublicSubpages().then((m) => ({ default: m.NotFoundView })));
const NewsIndexView = lazy(() => loadNewsViews().then((m) => ({ default: m.NewsIndexView })));
const ArticleDetailView = lazy(() =>
  loadNewsViews().then((m) => ({ default: m.ArticleDetailView }))
);
const LegacyUrlMapView = lazy(loadLegacyUrlMapView);
const DesignSystemView = lazy(loadDesignSystemView);
const CommandPalette = lazy(loadCommandPalette);

type AppMode = 'public' | 'portal';

function RouteSkeleton() {
  return (
    <div className="ds-section mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading view">
      <div className="h-4 w-40 animate-pulse bg-[var(--bg-inset)]" />
      <div className="mt-3 h-10 w-2/3 max-w-xl animate-pulse bg-[var(--bg-surface-alt)]" />
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="h-32 animate-pulse border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
        <div className="h-32 animate-pulse border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
        <div className="h-32 animate-pulse border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
      </div>
    </div>
  );
}

function readInitialRoute(rawUrl?: string): {
  mode: AppMode;
  page: string;
  slug?: string;
  tab?: string;
  portalRole: RoleId;
  portalScreen: string;
} {
  if (typeof window === 'undefined' && !rawUrl) {
    return { mode: 'public', page: 'home', portalRole: 'applicant', portalScreen: 'A05' };
  }
  const source = rawUrl ? new URL(rawUrl, 'http://ssr.local') : new URL(window.location.href);
  const params = new URLSearchParams(source.search);
  const view = params.get('view');
  const screen = params.get('screen') || 'A05';
  const queryPage = params.get('page');
  const slug = params.get('slug') || undefined;
  const tab = params.get('tab') || undefined;

  if (view === 'portal') {
    const portalRole = inferRoleFromScreenId(screen);
    return { mode: 'portal', page: 'home', portalRole, portalScreen: screen };
  }
  if (queryPage) {
    // Normalize legacy ?page=foundations alias to ?page=design-system
    const normalizedPage = queryPage === 'foundations' ? 'design-system' : queryPage;
    return {
      mode: 'public',
      page: normalizedPage,
      slug,
      tab,
      portalRole: 'applicant',
      portalScreen: 'A05',
    };
  }
  const pathname = stripBase(source.pathname).replace(/^\/(en|ms)(?=\/|$)/i, '') || '/';
  if (pathname && pathname !== '/') {
    const resolved = resolveClientPathname(pathname);
    return {
      mode: 'public',
      page: resolved.page,
      slug: resolved.slug,
      tab: resolved.tab,
      portalRole: 'applicant',
      portalScreen: 'A05',
    };
  }
  return { mode: 'public', page: 'home', slug, tab, portalRole: 'applicant', portalScreen: 'A05' };
}

export default function App({
  initialUrl,
  initialLang,
  initialThemeChoice,
  initialDensity,
  homeNews,
  newsIndex,
  newsArticle,
  programmeDetail,
  schoolDetail,
  catalogIndex,
}: {
  initialUrl?: string;
  initialLang?: Language;
  initialThemeChoice?: 'light' | 'dark' | 'system' | null;
  initialDensity?: 'comfortable' | 'compact' | null;
  homeNews?: HomeNewsData | null;
  newsIndex?: NewsIndexData | null;
  newsArticle?: NewsArticle | null;
  programmeDetail?: Programme | null;
  schoolDetail?: SchoolDetailData | null;
  catalogIndex?: CatalogIndexData | null;
} = {}) {
  const initial = readInitialRoute(initialUrl);
  const [lang, setLang] = useState<Language>(initialLang ?? getInitialLanguage);
  const [mode, setMode] = useState<AppMode>(initial.mode);
  const [page, setPage] = useState<string>(initial.page);
  const [slug, setSlug] = useState<string | undefined>(initial.slug);
  const [tab, setTab] = useState<string | undefined>(initial.tab);
  const [portalRole, setPortalRole] = useState<RoleId>(initial.portalRole);
  const [portalScreen, setPortalScreen] = useState<string>(initial.portalScreen);
  const [activePortalContext, setActivePortalContext] = useState<{ role: RoleId; screenId: string }>({
    role: initial.portalRole,
    screenId: initial.portalScreen,
  });
  const [applyProgSlug, setApplyProgSlug] = useState<string | undefined>(undefined);

  const themeController = useThemeAndDensity(
    {
      shell: mode,
      role: activePortalContext.role,
      screenId: activePortalContext.screenId,
    },
    { themeChoice: initialThemeChoice, density: initialDensity }
  );

  const [shortlist, setShortlist] = useState<string[]>(() => {
    const fallback = ['diploma-in-pharmacy', 'bachelor-of-software-engineering-hons'];
    if (typeof window === 'undefined') return fallback;
    try {
      const saved = window.localStorage.getItem('auc_one_shortlist');
      return saved ? JSON.parse(saved) : fallback;
    } catch {
      return fallback;
    }
  });

  const [cmdOpen, setCmdOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [workspaceToken, setWorkspaceToken] = useState<string | null>(null);
  const firebaseListenerStartedRef = useRef(false);
  const firebaseUnsubRef = useRef<(() => void) | undefined>(undefined);

  const t = COPY[lang];

  // Prefetch-on-intent triggers for heaviest user journeys
  const prefetchPortal = useCallback(() => {
    void loadPlatformPortal();
  }, []);
  const prefetchProgrammes = useCallback(() => {
    void loadProgrammesView();
  }, []);

  // Sync URL query params cleanly without page reload
  const pushUrl = useCallback((next: Record<string, string | undefined>) => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) {
      if (v) params.set(k, v);
    }
    const qs = params.toString();
    const base = withBase(lang === 'ms' ? '/ms' : '/en');
    window.history.replaceState({}, '', qs ? `${base}/?${qs}` : base);
  }, [lang]);

  // Language switch rewrites the locale prefix without losing the current view.
  const syncLocalePrefix = (nextLang: Language) => {
    if (typeof window === 'undefined') return;
    const base = withBase(nextLang === 'ms' ? '/ms' : '/en');
    const bare = stripBase(window.location.pathname).replace(/^\/(en|ms)(?=\/|$)/i, '') || '/';
    window.history.replaceState({}, '', base + (bare === '/' ? '' : bare) + (window.location.search || ''));
  };

  // On-demand Firebase Auth listener — NEVER loaded on public pages or initial render.
  // Invoked only when the user opens Workspace & AI Hub or triggers Google Sign-In.
  const ensureFirebaseSession = useCallback(async () => {
    if (firebaseListenerStartedRef.current) return;
    firebaseListenerStartedRef.current = true;
    try {
      const fb = await import('./lib/firebase');
      void fb.testFirestoreConnection();
      firebaseUnsubRef.current = fb.initAuthListener((authUser, token) => {
        setUser(authUser);
        setWorkspaceToken(token);
        if (authUser) {
          fb.loadShortlist(authUser.uid)
            .then((saved) => {
              if (saved.length > 0) setShortlist(saved);
            })
            .catch(() => {
              // fallback to local shortlist cleanly
            });
        }
      });
    } catch {
      firebaseListenerStartedRef.current = false;
    }
  }, []);

  useEffect(() => {
    return () => {
      firebaseUnsubRef.current?.();
      firebaseUnsubRef.current = undefined;
    };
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
    syncLocalePrefix(nextLang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // ignore
    }
    if (user) {
      void import('./lib/firebase')
        .then((fb) =>
          fb.persistUserPreferences({
            uid: user.uid,
            displayName: user.displayName || user.email || 'AUC User',
            language: nextLang,
            marketingConsent: false,
          })
        )
        .catch(() => {});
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
        void import('./lib/firebase')
          .then((fb) => fb.persistShortlist(user.uid, next))
          .catch(() => {});
      }
      return next;
    });
  };

  const navigatePublic = (nextPage: string, nextSlug?: string, nextTab?: string) => {
    const resolvedPage = nextPage === 'foundations' ? 'design-system' : nextPage;
    setMode('public');
    setPage(resolvedPage);
    setSlug(nextSlug);
    setTab(nextTab);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') {
      const targetPath = buildPublicPath(resolvedPage, nextSlug, nextTab);
      const base = withBase(lang === 'ms' ? '/ms' : '/en');
      window.history.replaceState({}, '', base + (targetPath === '/' ? '' : targetPath));
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openPortal = (targetScreen = 'A02', targetRole?: RoleId, progSlug?: string) => {
    const resolvedRole: RoleId = targetRole || inferRoleFromScreenId(targetScreen);
    setPortalRole(resolvedRole);
    setPortalScreen(targetScreen);
    setActivePortalContext({ role: resolvedRole, screenId: targetScreen });
    setApplyProgSlug(progSlug);
    setMode('portal');
    setMobileMenuOpen(false);
    pushUrl({ view: 'portal', screen: targetScreen });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSignIn = async () => {
    const fb = await import('./lib/firebase');
    if (!firebaseListenerStartedRef.current) {
      firebaseListenerStartedRef.current = true;
      void fb.testFirestoreConnection();
      firebaseUnsubRef.current = fb.initAuthListener((authUser, token) => {
        setUser(authUser);
        setWorkspaceToken(token);
      });
    }
    const { user: signedUser, accessToken } = await fb.signInWithGoogleWorkspace();
    setUser(signedUser);
    setWorkspaceToken(accessToken);
    if (signedUser) {
      fb.loadShortlist(signedUser.uid)
        .then((saved) => {
          if (saved.length > 0) setShortlist(saved);
        })
        .catch(() => {});
    }
  };

  const handleSignOut = async () => {
    const { signOutAccount } = await import('./lib/firebase');
    await signOutAccount();
    setUser(null);
    setWorkspaceToken(null);
  };

  const handlePortalContextChange = useCallback((nextRole: RoleId, nextScreenId: string) => {
    setActivePortalContext((prev) =>
      prev.role === nextRole && prev.screenId === nextScreenId
        ? prev
        : { role: nextRole, screenId: nextScreenId }
    );
  }, []);

  const [clientProgramme, setClientProgramme] = useState<Programme | null>(null);
  const [clientSchool, setClientSchool] = useState<SchoolDetailData | null>(null);

  useEffect(() => {
    if (mode !== 'public' || page !== 'programme' || !slug || programmeDetail) return;
    let cancelled = false;
    fetch('/api/public/programme/' + encodeURIComponent(slug))
      .then((response) => (response.ok ? response.json() : null))
      .then((data: Programme | null) => {
        if (!cancelled && data && data.slug === slug) setClientProgramme(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [mode, page, slug, programmeDetail]);

  useEffect(() => {
    if (mode !== 'public' || page !== 'school' || !slug || schoolDetail) return;
    let cancelled = false;
    fetch('/api/public/school/' + encodeURIComponent(slug))
      .then((response) => (response.ok ? response.json() : null))
      .then((data: SchoolDetailData | null) => {
        if (!cancelled && data && data.school?.slug === slug) setClientSchool(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [mode, page, slug, schoolDetail]);

  const selectedProgramme =
    (clientProgramme && clientProgramme.slug === slug ? clientProgramme : programmeDetail) ??
    (slug ? PROGRAMMES.find((p) => p.slug === slug) ?? PROGRAMMES[0] : PROGRAMMES[0]);
  const effectiveSchoolDetail =
    clientSchool && clientSchool.school?.slug === slug ? clientSchool : schoolDetail;

  return (
    <ErrorBoundary onReset={() => navigatePublic('home')}>
      <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[var(--accent-solid)] focus:px-4 focus:py-2 focus:text-sm focus:text-[var(--accent-contrast)]"
        >
          Skip to main content
        </a>

        {mode === 'portal' ? (
          user ? (
          <div id="main-content">
            <Suspense fallback={<RouteSkeleton />}>
              <PlatformPortal
                key={`${portalRole}-${portalScreen}-${applyProgSlug || ''}`}
                lang={lang}
                initialRole={portalRole}
                initialScreen={portalScreen}
                initialProgrammeSlug={applyProgSlug}
                user={user}
                workspaceToken={workspaceToken}
                themeController={themeController}
                onContextChange={handlePortalContextChange}
                onSignIn={handleSignIn}
                onSignOut={handleSignOut}
                onOpenWorkspaceHub={() => {
                  void ensureFirebaseSession();
                }}
                onExitToPublic={() => navigatePublic('home')}
                onOpenCommandPalette={() => setCmdOpen(true)}
              />
            </Suspense>
          </div>
          ) : (
            <PortalLogin
              resolvedTheme={themeController.resolvedTheme}
              onGoogleSignIn={handleSignIn}
              onExitToPublic={() => navigatePublic('home')}
              onChooseAudience={(audience) => {
                if (audience === 'student') {
                  setPortalRole('student');
                  setPortalScreen('S01');
                } else {
                  setPortalRole('lecturer');
                  setPortalScreen('L01');
                }
              }}
            />
          )
        ) : (
          <>
            {/* DESKTOP QUIET INSTITUTIONAL UTILITY STRIP (hidden on mobile to keep sticky header <15%) */}
            <div className="hidden border-b border-[var(--border-subtle)] bg-[var(--bg-page)] lg:block">
              <div className="mx-auto flex h-6 max-w-[1280px] items-center justify-between gap-4 px-8 text-[12px] font-normal text-[var(--text-secondary)]">
                <div className="flex items-center gap-5">
                  <button type="button" onClick={() => navigatePublic('research')} className="hover:text-[var(--text-primary)]">
                    {t.subNav.research}
                  </button>
                  <button type="button" onClick={() => navigatePublic('campus-life')} className="hover:text-[var(--text-primary)]">
                    {t.subNav.campusLife}
                  </button>
                  <button type="button" onClick={() => navigatePublic('language-centre')} className="hover:text-[var(--text-primary)]">
                    {t.subNav.pilc}
                  </button>
                  <button type="button" onClick={() => navigatePublic('about')} className="hover:text-[var(--text-primary)]">
                    {t.subNav.about}
                  </button>
                  <button type="button" onClick={() => navigatePublic('agents')} className="hover:text-[var(--text-primary)]">
                    {t.subNav.agents}
                  </button>
                  <button type="button" onClick={() => navigatePublic('design-system')} className="hover:text-[var(--text-primary)]">
                    Design System
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <div role="group" aria-label="Language" className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleLanguageChange('en')}
                      className={lang === 'en' ? 'font-semibold text-[var(--accent)]' : 'hover:text-[var(--text-primary)]'}
                    >
                      EN
                    </button>
                    <span>/</span>
                    <button
                      type="button"
                      onClick={() => handleLanguageChange('ms')}
                      className={lang === 'ms' ? 'font-semibold text-[var(--accent)]' : 'hover:text-[var(--text-primary)]'}
                    >
                      BM
                    </button>
                  </div>
                  <span aria-hidden="true" className="text-[var(--border-strong)]">|</span>
                  <ThemeDensityControls
                    themeChoice={themeController.themeChoice}
                    resolvedTheme={themeController.resolvedTheme}
                    onChangeTheme={themeController.setThemeChoice}
                    density={themeController.density}
                    onChangeDensity={themeController.setDensity}
                    compact
                  />
                </div>
              </div>
            </div>

            {/* STRICT 3-ZONE TOP HEADER BAR (Brand — 5 Primary Links — Single Portal CTA) */}
            <header className="relative sticky top-0 z-30 overflow-hidden border-2 border-[var(--accent)] bg-[var(--bg-surface)]">
              {/* Crimson end blocks: original shape, size and colour, no lines inside */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 z-0 hidden w-16 lg:block"
                style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)', background: 'var(--accent-solid)' }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 z-0 hidden w-16 lg:block"
                style={{ clipPath: 'polygon(100% 100%, 100% 0, 0 100%)', background: 'var(--accent-solid)' }}
              />
              {/* Mobile-only compact corner accents (desktop blocks are hidden below lg) */}
              <NavMobileAccents />
              {/* Separate decorative lines on the white surface, flush to the diagonal cut */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-0 hidden w-[150px] overflow-hidden lg:block">
                <NavWedgeLines side="left" />
              </div>
              <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-0 hidden w-[150px] overflow-hidden lg:block">
                <NavWedgeLines side="right" />
              </div>
              <div className="relative z-10 mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:gap-8 lg:pl-[160px] lg:pr-[160px]">
                {/* Zone 1: Official ALFA University College Brand Mark */}
                <button
                  type="button"
                  onClick={() => navigatePublic('home')}
                  className="flex min-w-0 shrink-0 items-center gap-2.5 whitespace-nowrap text-left"
                >
                  <img
                    src={
                      themeController.resolvedTheme === 'dark'
                        ? OFFICIAL_BRAND_ASSETS.logoWhite
                        : OFFICIAL_BRAND_ASSETS.logoBlack
                    }
                    alt="ALFA University College"
                    className="h-8 w-auto shrink-0 sm:h-9"
                  />
                </button>

                {/* Zone 2: 5 Primary Editorial Links (Desktop) */}
                <nav
                  aria-label="Primary"
                  className="hidden items-center gap-7 lg:flex"
                >
                  {(
                    [
                      { id: 'home', label: t.nav.home },
                      { id: 'programmes', label: t.nav.programmes },
                      { id: 'schools', label: t.nav.schools },
                      { id: 'admissions', label: t.nav.admissions },
                      { id: 'fees', label: t.nav.fees },
                      { id: 'news', label: t.nav.news },
                      { id: 'contact', label: t.subNav.contact },
                    ] as const
                  ).map((item, index) => {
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
                        onMouseEnter={item.id === 'programmes' ? prefetchProgrammes : undefined}
                        onFocus={item.id === 'programmes' ? prefetchProgrammes : undefined}
                        className={`relative shrink-0 whitespace-nowrap py-2 text-[15px] font-medium tracking-[-0.01em] transition-colors ${
                          index > 0
                            ? "before:absolute before:-left-3.5 before:top-1/2 before:h-5 before:w-px before:-translate-y-1/2 before:bg-[var(--accent)]/40 before:content-['']"
                            : ''
                        } ${
                          active
                            ? 'border-b-2 border-[var(--accent)] text-[var(--accent)]'
                            : 'text-[var(--text-primary)] hover:text-[var(--accent)]'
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
                    onClick={() => setCmdOpen(true)}
                    aria-label={t.subNav.search}
                    title={t.subNav.search + ' (⌘K)'}
                    className="ds-control hidden h-[var(--control-h)] w-[var(--control-h)] shrink-0 items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)] lg:inline-flex"
                  >
                    <Search className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openPortal('A02', 'applicant')}
                    onMouseEnter={prefetchPortal}
                    onFocus={prefetchPortal}
                    className="ds-control inline-flex shrink-0 whitespace-nowrap items-center bg-[var(--accent-solid)] px-3 text-xs font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)] sm:px-4 sm:text-sm"
                  >
                    <span className="sm:hidden">AUC One</span>
                    <span className="hidden sm:inline">{t.nav.portal}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen((v) => !v)}
                    aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                    aria-expanded={mobileMenuOpen}
                    /* A11Y_TOUCH_FLOOR: 44x44 minimum mobile touch target (WCAG 2.5.8) */
                    className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] lg:hidden"
                  >
                    {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* Composed Mobile Navigation Drawer */}
              {mobileMenuOpen && (
                <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-5 lg:hidden">
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setCmdOpen(true);
                      }}
                      className="inline-flex min-h-[var(--control-h)] flex-1 items-center gap-2 border border-[var(--border-strong)] px-3 text-sm text-[var(--text-secondary)]"
                    >
                      <Search className="h-4 w-4" aria-hidden="true" />
                      <span>{t.subNav.search}</span>
                    </button>
                    <div className="flex border border-[var(--border-strong)]">
                      <button
                        type="button"
                        onClick={() => handleLanguageChange('en')}
                        className={`min-h-[var(--control-h)] px-3 text-xs font-medium ${
                          lang === 'en'
                            ? 'bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        EN
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLanguageChange('ms')}
                        className={`min-h-[var(--control-h)] px-3 text-xs font-medium ${
                          lang === 'ms'
                            ? 'bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        BM
                      </button>
                    </div>
                  </div>
                  <div className="border-b border-[var(--border-subtle)] py-4">
                    <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">
                      Display Theme &amp; Density
                    </p>
                    <ThemeDensityControls
                      themeChoice={themeController.themeChoice}
                      resolvedTheme={themeController.resolvedTheme}
                      onChangeTheme={themeController.setThemeChoice}
                      density={themeController.density}
                      onChangeDensity={themeController.setDensity}
                      showLabels
                    />
                  </div>
                  <nav aria-label="Mobile navigation" className="mt-4 grid grid-cols-2 gap-2">
                    {[
                      { id: 'home', label: t.nav.home },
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
                      { id: 'design-system', label: 'Design System' },
                      { id: 'accessibility', label: 'Accessibility' },
                      { id: 'url-map', label: t.subNav.urlMap },
                    ].map((link) => (
                      <button
                        key={link.id}
                        type="button"
                        onClick={() => navigatePublic(link.id)}
                        className="min-h-[var(--control-h)] border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-left text-sm font-medium text-[var(--text-primary)]"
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
              {page === 'home' ? (
                <PublicHome
                  lang={lang}
                  shortlist={shortlist}
                  onToggleShortlist={handleToggleShortlist}
                  onNavigatePage={(p, s) => navigatePublic(p, s)}
                  onStartApply={(progSlug) => openPortal('A05', 'applicant', progSlug)}
                  news={homeNews}
                  onPrefetchProgrammes={prefetchProgrammes}
                  onPrefetchPortal={prefetchPortal}
                />
              ) : (
                <Suspense fallback={<RouteSkeleton />}>
                  {page === 'programmes' && (
                    <ProgrammesIndex
                      lang={lang}
                      programmes={catalogIndex?.programmes}
                      schools={catalogIndex?.schools}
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
                    <SchoolsIndexView
                      lang={lang}
                      onNavigatePage={navigatePublic}
                      programmes={catalogIndex?.programmes}
                      schools={catalogIndex?.schools}
                    />
                  )}
                  {page === 'school' && (
                    <SchoolDetailView
                      slug={slug || 'visual-communication'}
                      lang={lang}
                      onNavigatePage={navigatePublic}
                      onStartApply={(s) => openPortal('A05', 'applicant', s)}
                      detail={effectiveSchoolDetail}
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
                    <NewsIndexView lang={lang} onNavigatePage={navigatePublic} articles={newsIndex?.items} />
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
                  {page === 'accessibility' && (
                    <AccessibilityAndMobileView onNavigatePage={navigatePublic} />
                  )}
                  {(page === 'design-system' || page === 'foundations') && (
                    <DesignSystemView
                      activeTheme={themeController.resolvedTheme}
                      activeDensity={themeController.density}
                      onNavigatePage={navigatePublic}
                    />
                  )}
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
                    'design-system',
                    'foundations',
                    'url-map',
                    'search',
                  ].includes(page) && <NotFoundView onNavigatePage={navigatePublic} />}
                </Suspense>
              )}
              {page !== 'not-found' && page !== 'design-system' && page !== 'foundations' && (
                <PageFigure page={page} />
              )}
            </main>

            {/* INSTITUTIONAL FOOTER */}
            <footer className="mt-16 border-t border-[var(--border-subtle)] bg-[var(--bg-chrome)] text-[var(--text-chrome)]">
              <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
                <div>
                  <img
                    src={OFFICIAL_BRAND_ASSETS.logoWhite}
                    alt="ALFA University College"
                    className="h-11 w-auto"
                  />
                  <p className="mt-3 text-xs font-medium text-[var(--text-chrome)]">
                    {INSTITUTION_PROFILE.motto} · {INSTITUTION_PROFILE.tagline}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-chrome-muted)]">
                    {INSTITUTION_PROFILE.address}
                  </p>
                  <p className="mt-1.5 text-xs text-[var(--text-chrome-muted)]">
                    Tel: {INSTITUTION_PROFILE.tel} · Fax: {INSTITUTION_PROFILE.fax} · {INSTITUTION_PROFILE.email}
                  </p>
                  <p className="mt-1.5 text-[11px] text-[var(--text-chrome-muted)]">
                    {INSTITUTION_PROFILE.iptsRef} · MQA &amp; ISO Certified (since 2015)
                  </p>
                  <p className="mt-4 text-[11px] leading-relaxed text-[var(--text-chrome-muted)]">
                    {t.pdpaNotice}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-chrome)]">
                    Study at ALFA
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs text-[var(--text-chrome-muted)]">
                    <li>
                      <button
                        type="button"
                        onClick={() => navigatePublic('programmes')}
                        onMouseEnter={prefetchProgrammes}
                        onFocus={prefetchProgrammes}
                        className="hover:text-[var(--text-chrome)]"
                      >
                        All 62 Programmes
                      </button>
                    </li>
                    <li><button type="button" onClick={() => navigatePublic('schools')} className="hover:text-[var(--text-chrome)]">8 Specialist Schools</button></li>
                    <li><button type="button" onClick={() => navigatePublic('admissions')} className="hover:text-[var(--text-chrome)]">Local &amp; International Admissions</button></li>
                    <li><button type="button" onClick={() => navigatePublic('fees')} className="hover:text-[var(--text-chrome)]">Fees &amp; Billplz Guide</button></li>
                    <li><button type="button" onClick={() => navigatePublic('language-centre')} className="hover:text-[var(--text-chrome)]">Language Centre (PILC)</button></li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-chrome)]">
                    Institution &amp; Governance
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs text-[var(--text-chrome-muted)]">
                    <li><button type="button" onClick={() => navigatePublic('about')} className="hover:text-[var(--text-chrome)]">About &amp; Public Policies</button></li>
                    <li><button type="button" onClick={() => navigatePublic('research')} className="hover:text-[var(--text-chrome)]">Research Hub</button></li>
                    <li><button type="button" onClick={() => navigatePublic('campus-life')} className="hover:text-[var(--text-chrome)]">Campus Life &amp; Hostel</button></li>
                    <li><button type="button" onClick={() => navigatePublic('agents')} className="hover:text-[var(--text-chrome)]">Become an Agent (Referral Only)</button></li>
                    <li><button type="button" onClick={() => navigatePublic('contact')} className="hover:text-[var(--text-chrome)]">Contact &amp; USJ 1 Map</button></li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-chrome)]">
                    AUC One Platform &amp; Compliance
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs text-[var(--text-chrome-muted)]">
                    <li>
                      <button
                        type="button"
                        onClick={() => openPortal('A05', 'applicant')}
                        onMouseEnter={prefetchPortal}
                        onFocus={prefetchPortal}
                        className="hover:text-[var(--text-chrome)]"
                      >
                        Applicant Portal (Journey F1)
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => openPortal('S01', 'student')}
                        onMouseEnter={prefetchPortal}
                        onFocus={prefetchPortal}
                        className="hover:text-[var(--text-chrome)]"
                      >
                        Student &amp; Staff Portal (11 Roles)
                      </button>
                    </li>
                    <li><button type="button" onClick={() => navigatePublic('url-map')} className="hover:text-[var(--text-chrome)]">212 Legacy URL Migration Map</button></li>
                    <li><button type="button" onClick={() => navigatePublic('privacy')} className="hover:text-[var(--text-chrome)]">PDPA 2010 Privacy Notice</button></li>
                    <li><button type="button" onClick={() => navigatePublic('accessibility')} className="hover:text-[var(--text-chrome)]">WCAG 2.2 AA &amp; Mobile Architecture</button></li>
                    <li><button type="button" onClick={() => navigatePublic('design-system')} className="hover:text-[var(--text-chrome)]">Design system reference</button></li>
                  </ul>
                </div>
              </div>
              <div className="border-t border-[var(--border-chrome)]">
                <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-4 py-4 text-[11px] text-[var(--text-chrome-muted)] sm:px-6 lg:px-8">
                  <span>© 2026 ALFA University College, Subang Jaya, Malaysia.</span>
                  <span>Billplz Hosted Payments · Cookie-Free Analytics · Bilingual EN / BM</span>
                </div>
              </div>
            </footer>
          </>
        )}

        {/* GLOBAL COMMAND PALETTE (⌘K) — Lazy-loaded only when opened */}
        {cmdOpen && (
          <Suspense fallback={null}>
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
          </Suspense>
        )}
      </div>
    </ErrorBoundary>
  );
}