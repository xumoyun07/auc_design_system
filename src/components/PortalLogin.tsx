import { useState } from 'react';
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Eye, EyeOff, GraduationCap } from 'lucide-react';
import { EDITORIAL_PHOTOS, OFFICIAL_BRAND_ASSETS } from '../data/catalog';
import type { ResolvedTheme } from '../utils/theme';

type Audience = 'staff' | 'student';

const AUDIENCES: Array<{
  id: Audience;
  label: string;
  description: string;
  Icon: typeof BriefcaseBusiness;
}> = [
  {
    id: 'staff',
    label: 'Staff',
    description: 'Lecturers, admissions, registry, finance and management',
    Icon: BriefcaseBusiness,
  },
  {
    id: 'student',
    label: 'Student',
    description: 'Applicants and enrolled students',
    Icon: GraduationCap,
  },
];

/**
 * Gate in front of AUC One. No portal screen renders until a session exists,
 * so the role mock-ups cannot be reached by URL or by clicking the CTA.
 * Desktop keeps the split editorial panel; phones get a merged role switch
 * and sign-in form on one screen.
 */
export function PortalLogin({
  resolvedTheme,
  onGoogleSignIn,
  onExitToPublic,
  onChooseAudience,
  onPreview,
}: {
  resolvedTheme: ResolvedTheme;
  onGoogleSignIn: () => Promise<void>;
  onExitToPublic: () => void;
  onChooseAudience: (audience: Audience) => void;
  onPreview?: () => void;
}) {
  const [audience, setAudience] = useState<Audience | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const mobileAudience: Audience = audience ?? 'student';

  const choose = (next: Audience) => {
    setAudience(next);
    setMessage('');
    onChooseAudience(next);
  };

  const handlePasswordSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setMessage('Enter your AUC One email and password.');
      return;
    }
    setMessage('Password sign-in is not enabled in this release. Continue with Google.');
  };

  const handleGoogle = async (role: Audience) => {
    setBusy(true);
    setMessage('');
    try {
      if (!audience) onChooseAudience(role);
      await onGoogleSignIn();
    } catch (error) {
      setMessage(
        error instanceof Error && error.message
          ? `Google sign-in failed: ${error.message}`
          : 'Google sign-in is unavailable right now. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  const emailId = (suffix: string) => 'portal-email-' + suffix;

  const renderForm = (role: Audience, suffix: string) => (
    <>
      <form onSubmit={handlePasswordSubmit} className="mt-4 space-y-3">
        <div>
          <label htmlFor={emailId(suffix)} className="block text-xs font-medium text-[var(--text-primary)]">
            Email
          </label>
          <input
            id={emailId(suffix)}
            type="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder={role === 'student' ? 'name@student.alfa.edu.my' : 'name@alfa.edu.my'}
            className="mt-1 min-h-[var(--control-h)] w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm focus:border-[var(--accent)]"
          />
        </div>
        <div>
          <label htmlFor={'portal-password-' + suffix} className="block text-xs font-medium text-[var(--text-primary)]">
            Password
          </label>
          <div className="relative mt-1">
            <input
              id={'portal-password-' + suffix}
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="min-h-[var(--control-h)] w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 pr-11 text-sm focus:border-[var(--accent)]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </div>
        <button
          type="submit"
          className="ds-control w-full border border-[var(--text-primary)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)]"
        >
          Sign in
        </button>
      </form>

      <div className="my-4 flex items-center gap-3 text-xs text-[var(--text-secondary)]">
        <span className="h-px flex-1 bg-[var(--border-subtle)]" />
        or
        <span className="h-px flex-1 bg-[var(--border-subtle)]" />
      </div>

      <button
        type="button"
        onClick={() => handleGoogle(role)}
        disabled={busy}
        className="ds-control inline-flex w-full items-center justify-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--text-primary)] disabled:opacity-60"
      >
        <span aria-hidden="true" className="font-semibold text-[#4285F4]">G</span>
        {busy ? 'Opening Google…' : 'Continue with Google'}
      </button>

      {message && (
        <p role="status" className="mt-4 text-xs leading-relaxed text-[var(--accent)]">
          {message}
        </p>
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-[var(--bg-page)]">
      {/* Phone chrome: one compact row, no duplicated eyebrow */}
      <header className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 lg:hidden">
        <img
          src={resolvedTheme === 'dark' ? OFFICIAL_BRAND_ASSETS.logoWhite : OFFICIAL_BRAND_ASSETS.logoBlack}
          alt="ALFA University College"
          className="h-7 w-auto"
        />
        <button
          type="button"
          onClick={onExitToPublic}
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Public site
        </button>
      </header>

      <div className="grid min-h-[calc(100vh-53px)] lg:min-h-screen lg:grid-cols-2">
        {/* Desktop editorial panel */}
        <aside className="relative hidden overflow-hidden lg:block">
          <img
            src={EDITORIAL_PHOTOS.campusBuilding.src}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="hero-scrim-crimson pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-black/70 via-black/30 to-transparent" aria-hidden="true" />
          <div className="relative flex h-full flex-col justify-end p-10 xl:p-14">
            <div className="max-w-md">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-white/80">AUC One platform</p>
              <h2 className="mt-3 font-serif text-4xl font-normal leading-[1.1] tracking-tight text-white xl:text-5xl">
                One account for every ALFA journey.
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/85">
                Applicants, students and staff sign in here. Portal screens stay private until your
                account is verified.
              </p>
              <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-white/25 pt-5">
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.12em] text-white/70">Programmes</dt>
                  <dd className="mt-1 font-mono text-xl text-white">62</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.12em] text-white/70">Schools</dt>
                  <dd className="mt-1 font-mono text-xl text-white">8</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.12em] text-white/70">Roles</dt>
                  <dd className="mt-1 font-mono text-xl text-white">11</dd>
                </div>
              </dl>
            </div>
            <p className="mt-8 text-[11px] text-white/70">© 2026 ALFA University College · USJ 1, Subang Jaya</p>
          </div>
        </aside>

        {/* Sign-in column */}
        <main className="flex flex-col">
          <div className="hidden items-center justify-between px-8 pt-6 lg:flex xl:px-12">
            <img
              src={resolvedTheme === 'dark' ? OFFICIAL_BRAND_ASSETS.logoWhite : OFFICIAL_BRAND_ASSETS.logoBlack}
              alt="ALFA University College"
              className="h-8 w-auto"
            />
            <button
              type="button"
              onClick={onExitToPublic}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to public site
            </button>
          </div>

          <div className="flex flex-1 items-start justify-center px-4 pb-8 pt-7 sm:px-8 lg:items-center lg:px-12 lg:py-10">
            <div className="w-full max-w-[380px]">
              {/* Desktop: two-step role choice, unchanged */}
              <div className="hidden lg:block">
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">AUC One</p>
                <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[var(--text-primary)] sm:text-[34px]">
                  {audience ? `${audience === 'staff' ? 'Staff' : 'Student'} sign-in` : 'Sign in'}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {audience
                    ? 'Use your authorised ALFA account. Google Workspace accounts are verified by IT.'
                    : 'Choose your account type to continue. Portal screens are private.'}
                </p>

                {!audience ? (
                  <div className="mt-7 space-y-3">
                    {AUDIENCES.map(({ id, label, description, Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => choose(id)}
                        className="group flex w-full items-center gap-3 border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 text-left transition-colors hover:border-[var(--text-primary)]"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[var(--border-subtle)] bg-[var(--bg-page)]">
                          <Icon className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-[var(--text-primary)]">{label}</span>
                          <span className="mt-0.5 block text-xs leading-snug text-[var(--text-secondary)]">{description}</span>
                        </span>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() => {
                        setAudience(null);
                        setMessage('');
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Change account type
                    </button>
                    {renderForm(audience, 'd')}
                  </div>
                )}
              </div>

              {/* Phone: role switch and form on one screen */}
              <div className="lg:hidden">
                <h1 className="font-serif text-[32px] font-normal leading-tight tracking-tight text-[var(--text-primary)]">
                  Sign in
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Portal screens are private. Choose your account type.
                </p>

                <div role="tablist" aria-label="Account type" className="mt-5 grid grid-cols-2 border border-[var(--border-strong)]">
                  {AUDIENCES.map(({ id, label }) => {
                    const active = mobileAudience === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        id={'login-tab-' + id}
                        aria-selected={active}
                        aria-controls="login-form-mobile"
                        onClick={() => choose(id)}
                        className={`min-h-[var(--control-h)] px-3 text-sm font-medium transition-colors ${
                          active
                            ? 'bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                            : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5" id="login-form-mobile" role="tabpanel" aria-labelledby={'login-tab-' + mobileAudience}>
                  {renderForm(mobileAudience, 'm')}
                </div>

                <p className="mt-6 border-t border-[var(--border-subtle)] pt-4 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  Authorised ALFA accounts only · IT support{' '}
                  <a href="mailto:it@alfa.edu.my" className="text-[var(--accent)] hover:underline">it@alfa.edu.my</a>
                </p>
              </div>

              {onPreview && (
                <div className="mt-6 border-t border-[var(--border-subtle)] pt-4">
                  <button
                    type="button"
                    onClick={onPreview}
                    className="w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-left text-xs font-medium text-[var(--text-primary)] hover:border-[var(--text-primary)]"
                  >
                    Preview the portal with demo data →
                  </button>
                  <p className="mt-1.5 text-[10.5px] leading-relaxed text-[var(--text-secondary)]">
                    Synthetic records only. No sign-in, no real student data; production access remains Google-verified.
                  </p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}