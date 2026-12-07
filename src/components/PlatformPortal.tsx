import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { ListToolbar } from './ListLimit';
import { HeaderWedgeDecor } from './HeaderWedgeDecor';
import type { AuthUser } from '../types/auth';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileCheck2,
  Grid,
  HelpCircle,
  Lock,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  Sparkles,
  UserPlus,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import {
  ALL_SCREENS_134,
  CORE_JOURNEYS_12,
  INITIAL_APPLICATIONS,
  INITIAL_RESULTS_BATCHES,
  MODULES_22,
  REGISTRAR_200_STUDENTS,
  ROLES,
  type AssessmentBatch,
  type RoleId,
  type SeedApplication,
  type StudentRow,
} from '../data/platformData';
import { OFFICIAL_BRAND_ASSETS, PROGRAMMES } from '../data/catalog';
import { COPY, formatMalaysianDate, type Language } from '../data/i18n';
import {
  canAcceptOffer,
  canAdvanceToEval,
  canStudentViewResult,
  canTransitionApplicationStatus,
  evaluateAttendanceStanding,
  validateModuleRegistration,
  type ApplicationStatus,
  type ResultStage,
} from '../utils/rules';
import { ThemeDensityControls } from './ThemeDensityControls';
import type { ThemeDensityController } from '../utils/theme';

const WorkspaceAiHub = lazy(() =>
  import('./WorkspaceAiHub').then((m) => ({ default: m.WorkspaceAiHub }))
);

interface PlatformPortalProps {
  lang: Language;
  initialRole: RoleId;
  initialScreen: string;
  initialProgrammeSlug?: string;
  user: AuthUser | null;
  workspaceToken: string | null;
  themeController: ThemeDensityController;
  onContextChange?: (role: RoleId, screenId: string) => void;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onOpenWorkspaceHub?: () => void;
  onExitToPublic: () => void;
  onOpenCommandPalette: () => void;
}

type ViewStateMode = 'default' | 'empty' | 'loading' | 'offline' | 'denied';

interface AuditEntry {
  id: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  at: string;
  ip: string;
}

const AVAILABLE_MODULES = [
  { code: 'SWE301', title: 'Distributed Systems Architecture', credits: 4, slot: 'Mon 09:00', prereqs: ['SWE201'], lecturer: 'Assoc. Prof. Dr. Jason Lee' },
  { code: 'SWE304', title: 'Human-Computer Interaction Studio', credits: 3, slot: 'Tue 14:00', prereqs: ['SWE101'], lecturer: 'Dr. Kavitha Subramaniam' },
  { code: 'SWE309', title: 'Cloud Infrastructure Security', credits: 4, slot: 'Mon 09:00', prereqs: ['SWE201'], lecturer: 'Ts. Razak Hamzah' },
  { code: 'PHM302', title: 'Clinical Pharmacology Advanced', credits: 4, slot: 'Wed 10:00', prereqs: ['PHM204'], lecturer: 'Dr. Anitha Devi' },
  { code: 'MPU312', title: 'Professional Ethics & PDPA Governance', credits: 3, slot: 'Thu 11:00', prereqs: [], lecturer: 'Pn. Salmah Kassim' },
];

export function PlatformPortal({
  lang,
  initialRole,
  initialScreen,
  initialProgrammeSlug,
  user,
  workspaceToken,
  themeController,
  onContextChange,
  onSignIn,
  onSignOut,
  onOpenWorkspaceHub,
  onExitToPublic,
  onOpenCommandPalette,
}: PlatformPortalProps) {
  const [role, setRole] = useState<RoleId>(initialRole);
  const [additiveRole, setAdditiveRole] = useState<RoleId | null>(null);
  const [screenId, setScreenId] = useState<string>(initialScreen || 'A05');
  const [showWorkspaceHub, setShowWorkspaceHub] = useState(false);
  const [showCoverageDrawer, setShowCoverageDrawer] = useState(false);
  const [stateMode, setStateMode] = useState<ViewStateMode>('default');

  useEffect(() => {
    onContextChange?.(role, screenId);
  }, [role, screenId, onContextChange]);

  // Shared live platform state across roles
  const [applications, setApplications] = useState<SeedApplication[]>(INITIAL_APPLICATIONS);
  const [resultsBatches, setResultsBatches] = useState<AssessmentBatch[]>(INITIAL_RESULTS_BATCHES);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([
    {
      id: 'aud-101',
      actor: 'Tan Chee Keong',
      role: 'Registrar',
      action: 'Reviewed student 360 record',
      target: 'AUC-2026-00417',
      at: '2026-12-04 09:14 MYT',
      ip: '10.14.2.41',
    },
    {
      id: 'aud-102',
      actor: 'Hafizah binti Mohd Noor',
      role: 'Admissions Officer',
      action: 'Issued conditional offer',
      target: 'APP-2026-0891',
      at: '2026-12-04 10:02 MYT',
      ip: '10.14.2.19',
    },
    {
      id: 'aud-103',
      actor: 'Siti Mariam Yusof',
      role: 'Finance Officer',
      action: 'Reconciled Billplz receipt #BPZ-88419',
      target: 'APP-2026-0893',
      at: '2026-12-04 11:27 MYT',
      ip: '10.14.2.55',
    },
  ]);

  // Journey F1 interactive Applicant form state (A05–A14)
  const [f1ProgSlug, setF1ProgSlug] = useState(initialProgrammeSlug || 'diploma-in-pharmacy');
  const [f1Intake, setF1Intake] = useState<'January 2027' | 'May 2027' | 'September 2027'>('September 2027');
  const [f1Mode, setF1Mode] = useState<'On Campus' | 'Open & Distance Learning (ODL)' | 'Work-Based Learning'>('On Campus');
  const [f1Type, setF1Type] = useState<'Malaysian' | 'International'>('International');
  const [f1PassportName, setF1PassportName] = useState('Chinedu Emmanuel Okafor');
  const [f1PreferredName, setF1PreferredName] = useState('Chinedu');
  const [f1Nationality, setF1Nationality] = useState('Nigeria');
  const [f1Qualification, setF1Qualification] = useState('WAEC Senior Secondary — 6 Credits (Mathematics, Biology, Chemistry, English)');
  const [f1English, setF1English] = useState('IELTS Academic 6.0');
  const [f1Docs, setF1Docs] = useState({ passport: true, transcripts: true, photo: true, healthForm: true });
  const [f1PdpaConsent, setF1PdpaConsent] = useState(true);
  const [f1MarketingConsent, setF1MarketingConsent] = useState(false);
  const [activeAppId, setActiveAppId] = useState<string>('app-2026-0891');
  const [billplzModalOpen, setBillplzModalOpen] = useState(false);
  const [billplzPurpose, setBillplzPurpose] = useState<'deposit' | 'tuition'>('deposit');

  // Agent new referral form state (G04)
  const [agentStudentName, setAgentStudentName] = useState('');
  const [agentStudentCountry, setAgentStudentCountry] = useState('Nigeria');
  const [agentStudentProg, setAgentStudentProg] = useState('bachelor-of-software-engineering-hons');
  const [agentFeedback, setAgentFeedback] = useState('');

  // Student Registration (S10) & Requests (S13)
  const [registeredModules, setRegisteredModules] = useState<string[]>(['SWE301', 'MPU312']);
  const [overrideRequested, setOverrideRequested] = useState(false);
  const [registrarOverrideApproved, setRegistrarOverrideApproved] = useState(false);
  const [studentPaidSemester, setStudentPaidSemester] = useState(false);
  const [studentRequests, setStudentRequests] = useState([
    { id: 'REQ-401', type: 'Enrolment Verification Letter', office: 'Registry', deadline: '8 December 2026', status: 'Ready for download' },
    { id: 'REQ-402', type: 'Official Academic Transcript', office: 'Registry', deadline: '11 December 2026', status: 'In review' },
  ]);

  // Lecturer Offline Attendance (L04 -> X06)
  const [offlineMode, setOfflineMode] = useState(false);
  const [roster, setRoster] = useState(
    REGISTRAR_200_STUDENTS.slice(0, 12).map((s, idx) => ({
      studentNo: s.studentNo,
      name: s.passportName,
      present: idx % 4 !== 0,
      priorPct: s.attendancePct,
    }))
  );
  const [offlineQueue, setOfflineQueue] = useState<
    Array<{ id: string; moduleCode: string; date: string; presentCount: number; totalCount: number }>
  >([]);
  const [attendanceNotice, setAttendanceNotice] = useState('');

  // Registrar 200-row table filters & selected 360 student
  const [regSearch, setRegSearch] = useState('');
  const [regNationality, setRegNationality] = useState('All');
  const [regStatus, setRegStatus] = useState('All');
  const [regPage, setRegPage] = useState(1);
  const [regPageSize, setRegPageSize] = useState(25);
  const [hiddenRegColumns, setHiddenRegColumns] = useState<string[]>([]);
  const regColumns = [
    { id: 'studentNo', label: 'Student No' },
    { id: 'name', label: 'Name' },
    { id: 'country', label: 'Country' },
    { id: 'programme', label: 'Programme' },
    { id: 'att', label: 'Att %' },
    { id: 'gpa', label: 'GPA' },
    { id: 'balance', label: 'Balance' },
    { id: 'status', label: 'Status' },
  ];
  const regColumnVisible = (id: string) => !hiddenRegColumns.includes(id);
  const toggleRegColumn = (id: string) =>
    setHiddenRegColumns((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id]
    );
  const [selectedStudent, setSelectedStudent] = useState<StudentRow>(REGISTRAR_200_STUDENTS[0]);

  // HR Leave requests (H04)
  const [leaveRequests, setLeaveRequests] = useState([
    { id: 'LV-901', staff: 'Dr. Kavitha Subramaniam', dept: 'Information Technology', dates: '14–16 Dec 2026', type: 'Conference Leave', status: 'Pending' as 'Pending' | 'Approved' | 'Rejected' },
    { id: 'LV-902', staff: 'Chef Azlan Shah Ibrahim', dept: 'Hospitality & Tourism', dates: '21–24 Dec 2026', type: 'Annual Leave', status: 'Pending' as 'Pending' | 'Approved' | 'Rejected' },
    { id: 'LV-903', staff: 'Ar. Faridah binti Omar', dept: 'Built Environment', dates: '28–29 Dec 2026', type: 'Annual Leave', status: 'Approved' as 'Pending' | 'Approved' | 'Rejected' },
  ]);

  // Finance Refund requests (F05)
  const [refunds, setRefunds] = useState([
    { id: 'RF-301', student: 'AUC-2026-00419', amount: 'RM 1,500', reason: 'Programme transfer credit balance', evidence: 'Billplz #BPZ-77201', status: 'Pending Approval' as 'Pending Approval' | 'Approved' },
    { id: 'RF-302', student: 'AUC-2026-00438', amount: 'USD 400', reason: 'Visa deferral adjustment', evidence: 'TT Receipt #MYB-1029', status: 'Approved' as 'Pending Approval' | 'Approved' },
  ]);

  const roleMeta = ROLES.find((r) => r.id === role) ?? ROLES[0];
  const additiveMeta = additiveRole ? ROLES.find((r) => r.id === additiveRole) : null;
  const isStrictlyReadOnly = Boolean(roleMeta.readOnly && (!additiveMeta || additiveMeta.readOnly));

  const roleScreens = useMemo(
    () =>
      ALL_SCREENS_134.filter(
        (s) => s.role === role || (additiveRole && s.role === additiveRole) || s.role === 'shared'
      ),
    [role, additiveRole]
  );

  const currentScreenMeta = ALL_SCREENS_134.find((s) => s.id === screenId);
  const activeApplication =
    applications.find((a) => a.id === activeAppId) ?? applications[0];

  const appendAudit = (action: string, target: string) => {
    setAuditLog((prev) => [
      {
        id: `aud-${Date.now()}`,
        actor: user?.displayName || roleMeta.syntheticPersona,
        role: additiveMeta ? `${roleMeta.label} + ${additiveMeta.label}` : roleMeta.label,
        action,
        target,
        at: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + ' MYT',
        ip: '10.14.8.102',
      },
      ...prev,
    ]);
  };

  const switchRoleAndScreen = (targetRole: RoleId, targetScreen?: string) => {
    setShowWorkspaceHub(false);
    setStateMode('default');
    setRole(targetRole);
    const meta = ROLES.find((r) => r.id === targetRole);
    setScreenId(targetScreen || meta?.defaultScreen || 'A02');
  };

  const jumpToScreen = (id: string) => {
    setShowWorkspaceHub(false);
    setShowCoverageDrawer(false);
    setStateMode(id === 'X05' ? 'empty' : id === 'X06' ? 'offline' : id === 'X07' ? 'denied' : 'default');
    const spec = ALL_SCREENS_134.find((s) => s.id === id);
    if (spec && spec.role !== 'shared') {
      setRole(spec.role);
    }
    setScreenId(id);
  };

  const handleSubmitF1Application = async () => {
    const prog = PROGRAMMES.find((p) => p.slug === f1ProgSlug) ?? PROGRAMMES[0];
    const newId = `app-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    const refNo = `APP-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    const newApp: SeedApplication = {
      id: newId,
      referenceNo: refNo,
      applicantName: f1PassportName.trim() || 'Synthetic Applicant',
      preferredName: f1PreferredName.trim() || f1PassportName.trim(),
      nationality: f1Type === 'Malaysian' ? 'Malaysia' : f1Nationality,
      applicantType: f1Type,
      programmeSlug: prog.slug,
      programmeTitle: prog.title,
      intake: f1Intake,
      studyMode: f1Mode,
      status: 'submitted',
      offerExpiryIso: '2027-08-15T23:59:59Z',
      depositPaidViaBillplz: false,
      documentsComplete: Object.values(f1Docs).every(Boolean),
      emgsStage: f1Type === 'International' ? 'Offer Letter' : 'Not Applicable',
      referringAgentCode: null,
      submittedAt: new Date().toISOString().slice(0, 10),
    };
    setApplications((prev) => [newApp, ...prev]);
    setActiveAppId(newId);
    appendAudit('Submitted Journey F1 application', refNo);
    if (user) {
      const { persistApplication } = await import('../lib/firebase');
      await persistApplication({
        id: newId,
        ownerId: user.uid,
        referenceNo: refNo,
        programmeSlug: prog.slug,
        programmeTitle: prog.title,
        intake: f1Intake,
        studyMode: f1Mode,
        applicantType: f1Type,
        passportName: newApp.applicantName,
        preferredName: newApp.preferredName,
        nationality: newApp.nationality,
        englishTest: f1English,
        qualificationSummary: f1Qualification,
        status: 'submitted',
        depositPaidViaBillplz: false,
        emgsStage: newApp.emgsStage,
      });
    }
    setScreenId('A11');
  };

  const advanceAppStatus = (appId: string, nextStatus: ApplicationStatus) => {
    if (isStrictlyReadOnly) {
      setStateMode('denied');
      return;
    }
    setApplications((prev) =>
      prev.map((a) => {
        if (a.id !== appId) return a;
        if (!canTransitionApplicationStatus(a.status, nextStatus)) return a;
        return { ...a, status: nextStatus };
      })
    );
    appendAudit(`Transitioned application to ${nextStatus}`, appId);
  };

  const handleBillplzConfirm = () => {
    if (billplzPurpose === 'deposit') {
      setApplications((prev) =>
        prev.map((a) =>
          a.id === activeApplication.id
            ? {
                ...a,
                depositPaidViaBillplz: true,
                status:
                  a.status === 'offer_accepted' || a.status === 'offer_issued'
                    ? 'deposit_paid'
                    : a.status,
              }
            : a
        )
      );
      appendAudit('Confirmed Billplz hosted deposit webhook', activeApplication.referenceNo);
      setBillplzModalOpen(false);
      setScreenId('A14');
    } else {
      setStudentPaidSemester(true);
      appendAudit('Confirmed Billplz hosted semester fee payment', 'AUC-2026-00417');
      setBillplzModalOpen(false);
      setScreenId('S09');
    }
  };

  const handleSaveAttendance = async () => {
    const presentCount = roster.filter((r) => r.present).length;
    const payload = {
      id: `att-${Date.now()}`,
      moduleCode: 'SWE301',
      date: new Date().toISOString().slice(0, 10),
      presentCount,
      totalCount: roster.length,
    };
    if (offlineMode) {
      setOfflineQueue((prev) => [payload, ...prev]);
      setAttendanceNotice(
        `Classroom offline: saved ${presentCount}/${roster.length} attendance locally. Zero work lost — sync when Wi-Fi returns.`
      );
      return;
    }
    if (user) {
      const { persistAttendanceSession } = await import('../lib/firebase');
      await persistAttendanceSession({
        id: payload.id,
        lecturerId: user.uid,
        moduleCode: payload.moduleCode,
        sessionDate: payload.date,
        presentCount: payload.presentCount,
        totalCount: payload.totalCount,
        syncedFromOffline: false,
      });
    }
    appendAudit(`Recorded class attendance (${presentCount}/${roster.length})`, 'SWE301');
    setAttendanceNotice(`Attendance synced live (${presentCount}/${roster.length} present).`);
  };

  const handleSyncOfflineQueue = async () => {
    if (offlineQueue.length === 0) return;
    if (user) {
      const { persistAttendanceSession } = await import('../lib/firebase');
      for (const item of offlineQueue) {
        await persistAttendanceSession({
          id: item.id,
          lecturerId: user.uid,
          moduleCode: item.moduleCode,
          sessionDate: item.date,
          presentCount: item.presentCount,
          totalCount: item.totalCount,
          syncedFromOffline: true,
        });
      }
    }
    appendAudit(`Synced ${offlineQueue.length} offline attendance session(s)`, 'L04 -> X06');
    setOfflineQueue([]);
    setOfflineMode(false);
    setAttendanceNotice('All offline classroom attendance batches synced cleanly.');
  };

  const handleAdvanceResultBatch = (batchId: string) => {
    if (isStrictlyReadOnly) {
      setStateMode('denied');
      return;
    }
    const order: ResultStage[] = ['entered', 'moderated', 'approved', 'released'];
    setResultsBatches((prev) =>
      prev.map((b) => {
        if (b.id !== batchId) return b;
        const idx = order.indexOf(b.stage);
        if (idx < 0 || idx >= order.length - 1) return b;
        const nextStage = order[idx + 1];
        appendAudit(`Advanced Results Board stage to ${nextStage}`, b.moduleCode);
        return { ...b, stage: nextStage };
      })
    );
  };

  const exportCsv = (filename: string, headers: string[], rows: string[][]) => {
    const csv = [headers.join(','), ...rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Filtered 200-row Registrar table
  const filteredStudents = useMemo(() => {
    const q = regSearch.trim().toLowerCase();
    return REGISTRAR_200_STUDENTS.filter((s) => {
      if (regNationality !== 'All' && s.nationality !== regNationality) return false;
      if (regStatus !== 'All' && s.status !== regStatus) return false;
      if (!q) return true;
      return (
        s.studentNo.toLowerCase().includes(q) ||
        s.passportName.toLowerCase().includes(q) ||
        s.programme.toLowerCase().includes(q) ||
        s.nationality.toLowerCase().includes(q)
      );
    });
  }, [regSearch, regNationality, regStatus]);

  const pageSize = regPageSize;
  const totalRegPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const pagedStudents = filteredStudents.slice((regPage - 1) * pageSize, regPage * pageSize);

  // Live Management answer to brief B1 question:
  const nigeriaSeptOffers = applications.filter(
    (a) =>
      a.nationality === 'Nigeria' &&
      a.intake === 'September 2027' &&
      ['offer_issued', 'offer_accepted', 'deposit_paid'].includes(a.status)
  ).length;

  return (
    <div className="min-h-screen bg-[var(--bg-page)]">
      {/* TOP PLATFORM COMMAND HEADER (Compact single-row sticky on mobile, full bar on desktop) */}
      <div className="sticky top-0 z-30 overflow-hidden border-b border-[var(--border-strong)] bg-[var(--bg-surface)]">
        <HeaderWedgeDecor from="xl" mobileAccents />
        <div className="relative z-10 mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3 xl:pl-[168px] xl:pr-[168px]">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onExitToPublic}
              aria-label="Back to Public Site"
              className="ds-control inline-flex shrink-0 items-center gap-1.5 border border-[var(--border-strong)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--text-primary)] sm:px-3"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Public Site</span>
            </button>
            <span className="hidden shrink-0 items-center sm:inline-flex">
              <img
                src={
                  themeController.resolvedTheme === 'dark'
                    ? OFFICIAL_BRAND_ASSETS.logoWhite
                    : OFFICIAL_BRAND_ASSETS.logoBlack
                }
                alt="ALFA University College"
                className="h-6 w-auto"
              />
            </span>
            <div className="min-w-0">
              <p className="truncate font-serif text-sm font-medium leading-tight text-[var(--text-primary)] sm:text-base">
                AUC One
              </p>
              <p className="truncate text-[11px] text-[var(--text-secondary)]">
                {roleMeta.label}
                {additiveMeta ? ` + ${additiveMeta.label}` : ''} ·{' '}
                <span className="font-mono text-[var(--accent)]">{screenId}</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div className="hidden lg:inline-flex">
              <ThemeDensityControls
                themeChoice={themeController.themeChoice}
                resolvedTheme={themeController.resolvedTheme}
                onChangeTheme={themeController.setThemeChoice}
                density={themeController.density}
                onChangeDensity={themeController.setDensity}
              />
            </div>

            <button
              type="button"
              onClick={onOpenCommandPalette}
              aria-label="Jump (⌘K) Quick search"
              className="ds-control inline-flex items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-page)] px-2.5 text-xs text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] sm:px-3"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden xl:inline">Jump (⌘K)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowWorkspaceHub((prev) => {
                  const next = !prev;
                  if (next) onOpenWorkspaceHub?.();
                  return next;
                });
              }}
              className={`ds-control inline-flex items-center gap-1.5 border px-2.5 text-xs font-medium sm:px-3 ${
                showWorkspaceHub
                  ? 'border-[var(--accent-solid)] bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--text-primary)]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Workspace &amp; AI</span>
              <span className="sm:hidden">AI</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCoverageDrawer(true)}
              className="ds-control inline-flex items-center gap-1.5 border border-[var(--text-primary)] bg-[var(--text-primary)] px-2.5 text-xs font-medium text-[var(--text-inverse)] hover:opacity-90 sm:px-3"
            >
              <Grid className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden xl:inline">134 Screens · 12 Journeys</span>
              <span className="xl:hidden">134</span>
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE / TABLET THEME & DENSITY CONTROL BAR (preserves 44x44 targets without top-bar overflow) */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:hidden">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 py-1.5 sm:px-6">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
            Display
          </span>
          <ThemeDensityControls
            themeChoice={themeController.themeChoice}
            resolvedTheme={themeController.resolvedTheme}
            onChangeTheme={themeController.setThemeChoice}
            density={themeController.density}
            onChangeDensity={themeController.setDensity}
          />
        </div>
      </div>

      {/* 11-ROLE SWITCHER STRIP (Scrolls naturally below sticky header on mobile to keep sticky chrome compact) */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]">
        <div className="mx-auto flex max-w-[1440px] items-center gap-1.5 overflow-x-auto px-4 py-2 sm:px-6">
          <span className="shrink-0 pr-2 text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
            Role (11):
          </span>
          {ROLES.map((r) => {
            const active = r.id === role;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => switchRoleAndScreen(r.id)}
                className={`ds-control shrink-0 whitespace-nowrap border px-2.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[var(--accent-solid)] bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--text-primary)]'
                }`}
              >
                {r.label}
                {r.readOnly ? ' (RO)' : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* MAIN PLATFORM LAYOUT (Mobile puts active task workspace FIRST; Desktop shows left rail + workspace) */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-4 py-5 sm:px-6 lg:grid-cols-12 lg:py-6">
        {/* LEFT RAIL: ROLE SCREENS + ADDITIVE ROLE + STATE INSPECTOR (below main on phone) */}
        <aside className="order-2 min-w-0 space-y-4 lg:order-1 lg:col-span-3">
          <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-mono uppercase text-[var(--accent)]">
                  {roleMeta.devicePriority}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
                  {roleMeta.syntheticPersona}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">{roleMeta.personaEmail}</p>
              </div>
              {isStrictlyReadOnly && (
                <span className="border border-[var(--text-primary)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--text-primary)]">
                  Read-Only
                </span>
              )}
            </div>

            {/* Additive role union selector (Part B Section 3) */}
            <div className="mt-3 border-t border-[var(--border-subtle)] pt-3">
              <label htmlFor="portal-additive-role" className="block text-[11px] font-medium text-[var(--text-secondary)]">
                Additive Second Role (Union Permissions):
              </label>
              <select
                id="portal-additive-role"
                aria-label="Additive Second Role (Union Permissions)"
                value={additiveRole || ''}
                onChange={(e) => setAdditiveRole((e.target.value || null) as RoleId | null)}
                className="ds-control mt-1 w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-primary)]"
              >
                <option value="">None (single role)</option>
                {ROLES.filter((r) => r.id !== role).map((r) => (
                  <option key={r.id} value={r.id}>
                    + {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Screen list for active role(s) */}
          <nav aria-label="Role screens" className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Screens ({roleScreens.length})
            </p>
            <div className="max-h-[320px] space-y-1 overflow-y-auto pr-1">
              {roleScreens.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => jumpToScreen(sc.id)}
                  className={`ds-row flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs ${
                    !showWorkspaceHub && screenId === sc.id
                      ? 'bg-[var(--accent-tint)] font-semibold text-[var(--accent)]'
                      : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)]'
                  }`}
                >
                  <span className="truncate">
                    <span className="mr-1.5 font-mono text-[11px] text-[var(--text-secondary)]">{sc.id}</span>
                    {sc.title}
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />
                </button>
              ))}
            </div>
          </nav>

          {/* Screen State Verification Controls (Default / Empty / Loading / Error / Denied) */}
          <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <p className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Verify Screen States (B13)
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'default', label: 'Default' },
                  { id: 'empty', label: 'Empty (X05)' },
                  { id: 'loading', label: 'Loading' },
                  { id: 'offline', label: 'Error / Offline' },
                  { id: 'denied', label: 'No Access (X07)' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setShowWorkspaceHub(false);
                    setStateMode(st.id);
                  }}
                  className={`min-h-[var(--control-h)] border px-2 text-[11px] font-medium ${
                    stateMode === st.id
                      ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--text-inverse)]'
                      : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* RIGHT WORKSPACE CANVAS (First on phone, right 9 cols on desktop) */}
        <main className="order-1 min-w-0 space-y-6 lg:order-2 lg:col-span-9">
          {showWorkspaceHub ? (
            <Suspense
              fallback={
                <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                  <div className="h-5 w-48 animate-pulse bg-[var(--bg-inset)]" />
                  <div className="mt-4 h-24 w-full animate-pulse bg-[var(--bg-surface-alt)]" />
                </div>
              }
            >
              <WorkspaceAiHub
                lang={lang}
                user={user}
                workspaceToken={workspaceToken}
                roleLabel={roleMeta.label}
                onSignIn={onSignIn}
                onSignOut={onSignOut}
              />
            </Suspense>
          ) : stateMode === 'empty' ? (
            <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
              <p className="font-mono text-xs text-[var(--accent)]">SCREEN X05 · EMPTY STATE</p>
              <h2 className="mt-2 font-serif text-2xl text-[var(--text-primary)]">
                Nothing waiting in {currentScreenMeta?.title || screenId}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
                There are currently no pending records matching your filters for this role. You can start a new workflow or clear filters to restore the full queue.
              </p>
              <button
                type="button"
                onClick={() => setStateMode('default')}
                className="mt-5 min-h-[var(--control-h)] bg-[var(--accent-solid)] px-5 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
              >
                Restore Active Records
              </button>
            </div>
          ) : stateMode === 'loading' ? (
            <div className="space-y-4 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6" aria-busy="true">
              <p className="font-mono text-xs text-[var(--text-secondary)]">LOADING STATE · {screenId}</p>
              <div className="h-7 w-2/3 animate-pulse bg-[var(--bg-inset)]" />
              <div className="h-4 w-1/2 animate-pulse bg-[var(--bg-surface-alt)]" />
              <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-3">
                <div className="h-24 animate-pulse bg-[var(--bg-surface-alt)]" />
                <div className="h-24 animate-pulse bg-[var(--bg-surface-alt)]" />
                <div className="h-24 animate-pulse bg-[var(--bg-surface-alt)]" />
              </div>
              <button
                type="button"
                onClick={() => setStateMode('default')}
                className="min-h-[var(--control-h)] border border-[var(--text-primary)] px-4 text-xs font-medium text-[var(--text-primary)]"
              >
                Finish Loading
              </button>
            </div>
          ) : stateMode === 'offline' ? (
            <div className="border border-[var(--accent)] bg-[var(--bg-surface)] p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <WifiOff className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                <div>
                  <p className="font-mono text-xs text-[var(--accent)]">SCREEN X06 · ERROR &amp; OFFLINE RECOVERY</p>
                  <h2 className="mt-1 font-serif text-2xl text-[var(--text-primary)]">
                    Connection interrupted — your work is preserved
                  </h2>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    Draft application answers and classroom attendance marks ({offlineQueue.length} queued batch(es)) remain safely cached in browser memory until connectivity returns.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        void handleSyncOfflineQueue();
                        setStateMode('default');
                      }}
                      className="inline-flex min-h-[var(--control-h)] items-center gap-2 bg-[var(--accent-solid)] px-5 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      Reconnect &amp; Sync Queue
                    </button>
                    <button
                      type="button"
                      onClick={() => setStateMode('default')}
                      className="min-h-[var(--control-h)] border border-[var(--border-strong)] px-4 text-sm text-[var(--text-primary)]"
                    >
                      Return to {screenId}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : stateMode === 'denied' ? (
            <div className="border border-[var(--text-primary)] bg-[var(--bg-surface)] p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                <div>
                  <p className="font-mono text-xs text-[var(--accent)]">SCREEN X07 · PERMISSION DENIED</p>
                  <h2 className="mt-1 font-serif text-2xl text-[var(--text-primary)]">
                    Your current role ({roleMeta.label}) has read-only or restricted access
                  </h2>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    Under PDPA minimum-privilege rules and AUC One RBAC, {roleMeta.label} cannot modify records here. Every access check is logged. Request an additive role from IT Administration (D02) or return to your permitted workspace.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setStateMode('default')}
                      className="min-h-[var(--control-h)] bg-[var(--text-primary)] px-5 text-sm font-medium text-[var(--text-inverse)] hover:opacity-90"
                    >
                      Return to Permitted Screen
                    </button>
                    <button
                      type="button"
                      onClick={() => switchRoleAndScreen('admin', 'D03')}
                      className="min-h-[var(--control-h)] border border-[var(--border-strong)] px-4 text-sm text-[var(--text-primary)]"
                    >
                      Inspect Permissions Matrix (D03)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* ACTIVE SCREEN HEADER + PDPA "WHY CAN I SEE THIS" NOTICE */}
              <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs text-[var(--accent)]">
                      {screenId} · {currentScreenMeta?.title || 'Workspace'} · Module #{currentScreenMeta?.moduleId || 2}
                    </p>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      {currentScreenMeta?.purpose || roleMeta.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-1.5 text-[11px] text-[var(--text-secondary)]">
                    <Eye className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>Why can I see this: Permitted by {roleMeta.label} RBAC scope</span>
                  </div>
                </div>
              </div>

              {/* ==================== ROLE 1: APPLICANT (A01–A18, JOURNEY F1) ==================== */}
              {role === 'applicant' && (
                <section className="space-y-6">
                  {/* Journey F1 Stepper Strip */}
                  <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      Journey F1: Application to Enrolment (Phone-First One-Sitting Flow)
                    </p>
                    <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
                      {[
                        { id: 'A05', lbl: '1. Programme' },
                        { id: 'A06', lbl: '2. Identity' },
                        { id: 'A07', lbl: '3. Academics' },
                        { id: 'A08', lbl: '4. English' },
                        { id: 'A09', lbl: '5. Documents' },
                        { id: 'A10', lbl: '6. Review' },
                        { id: 'A11', lbl: '7. Status' },
                        { id: 'A12', lbl: '8. Offer' },
                        { id: 'A13', lbl: '9. Billplz Deposit' },
                        { id: 'A14', lbl: '10. EMGS Visa' },
                      ].map((step) => (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => setScreenId(step.id)}
                          className={`ds-control shrink-0 whitespace-nowrap border px-3 text-xs font-medium ${
                            screenId === step.id
                              ? 'border-[var(--accent-solid)] bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                              : 'border-[var(--border-strong)] bg-[var(--bg-page)] text-[var(--text-primary)]'
                          }`}
                        >
                          {step.lbl}
                        </button>
                      ))}
                    </div>
                  </div>

                  {['A01', 'A02', 'A03', 'A04', 'A05'].includes(screenId) && (
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
                      <h2 className="font-serif text-2xl text-[var(--text-primary)]">
                        {screenId === 'A02'
                          ? `Welcome back, ${activeApplication.preferredName}`
                          : 'Step 1 (A05) — Choose Programme, Intake & Mode'}
                      </h2>
                      {screenId === 'A02' && (
                        <div className="mt-4 grid grid-cols-1 gap-[var(--stack-gap)] border-b border-[var(--border-subtle)] pb-6 sm:grid-cols-3">
                          <div className="border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4">
                            <p className="text-xs text-[var(--text-secondary)]">Active Application</p>
                            <p className="mt-1 font-mono text-sm font-semibold text-[var(--text-primary)]">
                              {activeApplication.referenceNo}
                            </p>
                            <p className="mt-0.5 text-xs text-[var(--accent)] uppercase">
                              {activeApplication.status.replace(/_/g, ' ')}
                            </p>
                          </div>
                          <div className="border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4">
                            <p className="text-xs text-[var(--text-secondary)]">Programme &amp; Intake</p>
                            <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                              {activeApplication.programmeTitle}
                            </p>
                            <p className="text-xs text-[var(--text-secondary)]">{activeApplication.intake}</p>
                          </div>
                          <div className="flex flex-col justify-between border border-[var(--accent)] bg-[var(--accent-tint)] p-4">
                            <p className="text-xs font-medium text-[var(--accent)]">Next Required Action</p>
                            <button
                              type="button"
                              onClick={() => setScreenId('A12')}
                              className="ds-control mt-2 bg-[var(--accent-solid)] px-4 text-xs font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
                            >
                              Review Offer &amp; Pay Deposit
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="mt-5 grid grid-cols-1 gap-[var(--stack-gap)] sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label htmlFor="f1-programme-select" className="block text-xs font-medium text-[var(--text-primary)]">
                            Programme (62 MQA-Governed Options)
                          </label>
                          <select
                            id="f1-programme-select"
                            aria-label="Programme (62 MQA-Governed Options)"
                            value={f1ProgSlug}
                            onChange={(e) => setF1ProgSlug(e.target.value)}
                            className="ds-control mt-1 w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
                          >
                            {PROGRAMMES.map((p) => (
                              <option key={p.slug} value={p.slug}>
                                {p.title} ({p.level})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label htmlFor="f1-intake-select" className="block text-xs font-medium text-[var(--text-primary)]">Intake Cohort</label>
                          <select
                            id="f1-intake-select"
                            aria-label="Intake Cohort"
                            value={f1Intake}
                            onChange={(e) => setF1Intake(e.target.value as typeof f1Intake)}
                            className="ds-control mt-1 w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
                          >
                            <option value="January 2027">January 2027</option>
                            <option value="May 2027">May 2027</option>
                            <option value="September 2027">September 2027</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor="f1-mode-select" className="block text-xs font-medium text-[var(--text-primary)]">Study Mode</label>
                          <select
                            id="f1-mode-select"
                            aria-label="Study Mode"
                            value={f1Mode}
                            onChange={(e) => setF1Mode(e.target.value as typeof f1Mode)}
                            className="ds-control mt-1 w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
                          >
                            <option value="On Campus">On Campus (USJ 1, Subang Jaya)</option>
                            <option value="Open & Distance Learning (ODL)">Open &amp; Distance Learning (ODL)</option>
                            <option value="Work-Based Learning">Work-Based Learning</option>
                          </select>
                        </div>
                      </div>
                      <div className="mt-6 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setScreenId('A06')}
                          className="ds-control inline-flex items-center gap-2 bg-[var(--accent-solid)] px-6 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
                        >
                          Continue to Personal Details (A06)
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}

                  {screenId === 'A06' && (
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
                      <h2 className="font-serif text-2xl text-[var(--text-primary)]">
                        Step 2 (A06) — Personal Identity (Passport &amp; Preferred Name)
                      </h2>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        Supports Malaysian naming conventions, single-name international passports, and preferred names separately (Part B11).
                      </p>
                      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="f1-category-select" className="block text-xs font-medium text-[var(--text-primary)]">Applicant Category</label>
                          <select
                            id="f1-category-select"
                            aria-label="Applicant Category"
                            value={f1Type}
                            onChange={(e) => setF1Type(e.target.value as typeof f1Type)}
                            className="ds-control mt-1 w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
                          >
                            <option value="Malaysian">Malaysian Citizen (RM Ledger)</option>
                            <option value="International">International Applicant (USD Ledger + EMGS)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[var(--text-primary)]">Nationality</label>
                          <input
                            type="text"
                            value={f1Type === 'Malaysian' ? 'Malaysia' : f1Nationality}
                            disabled={f1Type === 'Malaysian'}
                            onChange={(e) => setF1Nationality(e.target.value)}
                            className="mt-1 min-h-[var(--control-h)] w-full border border-[var(--border-strong)] px-3 text-sm disabled:bg-[var(--bg-inset)]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[var(--text-primary)]">
                            Full Legal Name (Exactly as on IC / Passport)
                          </label>
                          <input
                            type="text"
                            value={f1PassportName}
                            onChange={(e) => setF1PassportName(e.target.value)}
                            className="mt-1 min-h-[var(--control-h)] w-full border border-[var(--border-strong)] px-3 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[var(--text-primary)]">
                            Preferred Name (Used in Campus &amp; Classes)
                          </label>
                          <input
                            type="text"
                            value={f1PreferredName}
                            onChange={(e) => setF1PreferredName(e.target.value)}
                            className="mt-1 min-h-[var(--control-h)] w-full border border-[var(--border-strong)] px-3 text-sm"
                          />
                        </div>
                      </div>
                      <div className="mt-6 flex justify-between">
                        <button type="button" onClick={() => setScreenId('A05')} className="min-h-[var(--control-h)] border border-[var(--border-strong)] px-4 text-sm">
                          Back
                        </button>
                        <button type="button" onClick={() => setScreenId('A07')} className="min-h-[var(--control-h)] bg-[var(--accent-solid)] px-6 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]">
                          Next: Academic History (A07)
                        </button>
                      </div>
                    </div>
                  )}

                  {(screenId === 'A07' || screenId === 'A08') && (
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
                      <h2 className="font-serif text-2xl text-[var(--text-primary)]">
                        {screenId === 'A07' ? 'Step 3 (A07) — Academic History' : 'Step 4 (A08) — English Proficiency'}
                      </h2>
                      <div className="mt-4 space-y-4">
                        {screenId === 'A07' ? (
                          <textarea
                            rows={3}
                            value={f1Qualification}
                            onChange={(e) => setF1Qualification(e.target.value)}
                            className="w-full border border-[var(--border-strong)] p-3 text-sm"
                          />
                        ) : (
                          <input
                            type="text"
                            value={f1English}
                            onChange={(e) => setF1English(e.target.value)}
                            className="min-h-[var(--control-h)] w-full border border-[var(--border-strong)] px-3 text-sm"
                          />
                        )}
                      </div>
                      <div className="mt-6 flex justify-between">
                        <button
                          type="button"
                          onClick={() => setScreenId(screenId === 'A07' ? 'A06' : 'A07')}
                          className="min-h-[var(--control-h)] border border-[var(--border-strong)] px-4 text-sm"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={() => setScreenId(screenId === 'A07' ? 'A08' : 'A09')}
                          className="min-h-[var(--control-h)] bg-[var(--accent-solid)] px-6 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
                        >
                          Continue
                        </button>
                      </div>
                    </div>
                  )}

                  {screenId === 'A09' && (
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
                      <h2 className="font-serif text-2xl text-[var(--text-primary)]">
                        Step 5 (A09) — Supporting Documents (Sensitive Records Isolated)
                      </h2>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        Passport and health declaration documents are marked Sensitive under PDPA and access-restricted from general staff.
                      </p>
                      <div className="mt-4 space-y-2.5">
                        {[
                          { key: 'passport', label: 'Passport / IC bio-data page (Sensitive · 7-yr retention)' },
                          { key: 'transcripts', label: 'Certified academic transcripts & certificates' },
                          { key: 'photo', label: 'White-background passport photograph' },
                          { key: 'healthForm', label: 'EMGS Health Declaration Form (Sensitive)' },
                        ].map((docItem) => {
                          const checked = f1Docs[docItem.key as keyof typeof f1Docs];
                          return (
                            <label
                              key={docItem.key}
                              className="flex min-h-[var(--control-h)] items-center justify-between border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 text-sm"
                            >
                              <span>{docItem.label}</span>
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) =>
                                  setF1Docs((prev) => ({ ...prev, [docItem.key]: e.target.checked }))
                                }
                                className="h-4 w-4 accent-[var(--accent-solid)]"
                              />
                            </label>
                          );
                        })}
                      </div>
                      <div className="mt-6 flex justify-between">
                        <button type="button" onClick={() => setScreenId('A08')} className="min-h-[var(--control-h)] border border-[var(--border-strong)] px-4 text-sm">
                          Back
                        </button>
                        <button type="button" onClick={() => setScreenId('A10')} className="min-h-[var(--control-h)] bg-[var(--accent-solid)] px-6 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]">
                          Review &amp; Submit (A10)
                        </button>
                      </div>
                    </div>
                  )}

                  {screenId === 'A10' && (
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
                      <h2 className="font-serif text-2xl text-[var(--text-primary)]">
                        Step 6 (A10) — Review &amp; Separate PDPA Consent
                      </h2>
                      <dl className="mt-4 grid grid-cols-1 gap-3 border-y border-[var(--border-subtle)] py-4 text-sm sm:grid-cols-2">
                        <div>
                          <dt className="text-xs text-[var(--text-secondary)]">Programme</dt>
                          <dd className="font-medium text-[var(--text-primary)]">
                            {PROGRAMMES.find((p) => p.slug === f1ProgSlug)?.title}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[var(--text-secondary)]">Intake &amp; Mode</dt>
                          <dd className="font-medium text-[var(--text-primary)]">{f1Intake} · {f1Mode}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[var(--text-secondary)]">Passport / Preferred Name</dt>
                          <dd className="font-medium text-[var(--text-primary)]">
                            {f1PassportName} ({f1PreferredName})
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[var(--text-secondary)]">Documents Ready</dt>
                          <dd className="font-medium text-[var(--text-primary)]">
                            {Object.values(f1Docs).filter(Boolean).length} / 4 verified
                          </dd>
                        </div>
                      </dl>
                      <div className="mt-4 space-y-2.5 text-xs text-[var(--text-secondary)]">
                        <label className="flex items-start gap-2.5">
                          <input
                            type="checkbox"
                            checked={f1PdpaConsent}
                            onChange={(e) => setF1PdpaConsent(e.target.checked)}
                            className="mt-0.5 h-4 w-4 accent-[var(--accent-solid)]"
                          />
                          <span>
                            Required (Separate from marketing): I authorise ALFA University College to evaluate this application under PDPA 2010.
                          </span>
                        </label>
                        <label className="flex items-start gap-2.5">
                          <input
                            type="checkbox"
                            checked={f1MarketingConsent}
                            onChange={(e) => setF1MarketingConsent(e.target.checked)}
                            className="mt-0.5 h-4 w-4 accent-[var(--accent-solid)]"
                          />
                          <span>
                            Optional marketing consent: Send open-day updates (can be withdrawn anytime without losing portal access).
                          </span>
                        </label>
                      </div>
                      <div className="mt-6 flex justify-between">
                        <button type="button" onClick={() => setScreenId('A09')} className="min-h-[var(--control-h)] border border-[var(--border-strong)] px-4 text-sm">
                          Back
                        </button>
                        <button
                          type="button"
                          disabled={!f1PdpaConsent}
                          onClick={() => void handleSubmitF1Application()}
                          className="min-h-[var(--control-h)] bg-[var(--accent-solid)] px-6 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)] disabled:opacity-50"
                        >
                          Submit Application
                        </button>
                      </div>
                    </div>
                  )}

                  {screenId === 'A11' && (
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="font-serif text-2xl text-[var(--text-primary)]">
                          Step 7 (A11) — Live Application Timeline
                        </h2>
                        <span className="font-mono text-xs text-[var(--accent)]">
                          {activeApplication.referenceNo}
                        </span>
                      </div>
                      <ol className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-4">
                        {(['submitted', 'under_review', 'offer_issued', 'deposit_paid'] as const).map((st, idx) => {
                          const stages = ['draft', 'submitted', 'under_review', 'documents_requested', 'offer_issued', 'offer_accepted', 'deposit_paid', 'visa_in_progress', 'enrolled'];
                          const reached = stages.indexOf(activeApplication.status) >= stages.indexOf(st);
                          return (
                            <li
                              key={st}
                              className={`border p-4 ${
                                reached ? 'border-[var(--accent)] bg-[var(--accent-tint)]' : 'border-[var(--border-subtle)] bg-[var(--bg-page)]'
                              }`}
                            >
                              <p className="font-mono text-[11px] text-[var(--text-secondary)]">0{idx + 1}</p>
                              <p className="mt-1 text-sm font-medium capitalize text-[var(--text-primary)]">
                                {st.replace(/_/g, ' ')}
                              </p>
                            </li>
                          );
                        })}
                      </ol>
                      <div className="mt-6 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => setScreenId('A12')}
                          className="min-h-[var(--control-h)] bg-[var(--accent-solid)] px-5 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
                        >
                          View Offer &amp; Acceptance (A12)
                        </button>
                        <button
                          type="button"
                          onClick={() => switchRoleAndScreen('admissions', 'O01')}
                          className="min-h-[var(--control-h)] border border-[var(--text-primary)] px-4 text-sm font-medium text-[var(--text-primary)]"
                        >
                          Switch to Admissions Queue (O01)
                        </button>
                      </div>
                    </div>
                  )}

                  {(screenId === 'A12' || screenId === 'A13') && (
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
                      <h2 className="font-serif text-2xl text-[var(--text-primary)]">
                        {screenId === 'A12'
                          ? 'Step 8 (A12) — Offer Letter & Acceptance'
                          : 'Step 9 (A13) — Enrolment Deposit via Billplz Hosted Checkout'}
                      </h2>
                      <dl className="mt-4 grid grid-cols-1 gap-4 border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 text-sm sm:grid-cols-3">
                        <div>
                          <dt className="text-xs text-[var(--text-secondary)]">Programme &amp; Intake</dt>
                          <dd className="mt-0.5 font-medium text-[var(--text-primary)]">
                            {activeApplication.programmeTitle} · {activeApplication.intake}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[var(--text-secondary)]">Offer Expiry</dt>
                          <dd className="mt-0.5 font-medium text-[var(--text-primary)]">
                            {formatMalaysianDate(activeApplication.offerExpiryIso, lang)}{' '}
                            ({canAcceptOffer(activeApplication.offerExpiryIso, new Date().toISOString()) ? 'Valid' : 'Expired'})
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[var(--text-secondary)]">Enrolment Deposit</dt>
                          <dd className="mt-0.5 font-medium tabular-nums text-[var(--text-primary)]">
                            RM 3,000 ({activeApplication.depositPaidViaBillplz ? 'Paid via Billplz' : 'Unpaid'})
                          </dd>
                        </div>
                      </dl>
                      <p className="mt-4 border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3 text-xs text-[var(--text-secondary)]">
                        {COPY[lang].billplzNotice}
                      </p>
                      <div className="mt-5 flex flex-wrap gap-3">
                        {screenId === 'A12' && (
                          <button
                            type="button"
                            onClick={() => {
                              advanceAppStatus(activeApplication.id, 'offer_accepted');
                              setScreenId('A13');
                            }}
                            className="min-h-[var(--control-h)] bg-[var(--text-primary)] px-5 text-sm font-medium text-[var(--text-inverse)] hover:opacity-90"
                          >
                            Accept Offer &amp; Proceed to Deposit (A13)
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setBillplzPurpose('deposit');
                            setBillplzModalOpen(true);
                          }}
                          className="inline-flex min-h-[var(--control-h)] items-center gap-2 bg-[var(--accent-solid)] px-6 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
                        >
                          Proceed to Billplz Hosted Checkout
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}

                  {(screenId === 'A14' || ['A15', 'A16', 'A17', 'A18'].includes(screenId)) && (
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
                      <h2 className="font-serif text-2xl text-[var(--text-primary)]">
                        Step 10 (A14) — EMGS Visa &amp; eVAL Tracker
                      </h2>
                      {(() => {
                        const evalCheck = canAdvanceToEval({
                          applicantType: activeApplication.applicantType,
                          depositConfirmedByBillplz: activeApplication.depositPaidViaBillplz,
                          allRequiredDocumentsVerified: activeApplication.documentsComplete,
                        });
                        return (
                          <div className="mt-4 space-y-4">
                            <div
                              className={`border p-4 text-sm ${
                                evalCheck.allowed
                                  ? 'border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success-fg)]'
                                  : 'border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-fg)]'
                              }`}
                            >
                              <strong>EMGS eVAL Gate Check: </strong>
                              {evalCheck.allowed
                                ? 'Billplz deposit confirmed and verified documents complete — cleared to advance to eVAL.'
                                : evalCheck.reason}
                            </div>
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
                              {['Offer Letter', 'EMGS Submitted', 'VAL Approved', 'eVAL Issued', 'SEV & Arrival', 'Student Pass'].map((stage, idx) => (
                                <div key={stage} className="border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs">
                                  <span className="font-mono text-[10px] text-[var(--accent)]">0{idx + 1}</span>
                                  <p className="mt-1 font-medium text-[var(--text-primary)]">{stage}</p>
                                </div>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={() => switchRoleAndScreen('student', 'S01')}
                              className="inline-flex min-h-[var(--control-h)] items-center gap-2 bg-[var(--text-primary)] px-5 text-sm font-medium text-[var(--text-inverse)] hover:opacity-90"
                            >
                              Complete Enrolment -&gt; Open Student Dashboard (S01)
                              <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </section>
              )}

              {/* ==================== ROLE 2: AGENT (G01–G12, ZERO COMMISSION) ==================== */}
              {role === 'agent' && (
                <section className="space-y-6">
                  <div className="border border-[var(--text-primary)] bg-[var(--bg-surface-alt)] p-4 text-xs text-[var(--text-primary)]">
                    <strong>University Governance Rule: </strong>
                    {COPY[lang].agentRuleNotice}
                  </div>

                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-7">
                      <h2 className="font-serif text-xl text-[var(--text-primary)]">
                        Immutable Student Referral Log (G03 / G07)
                      </h2>
                      <div className="mt-4">
                        <ul className="space-y-2 md:hidden">
                          {applications
                            .filter((a) => a.referringAgentCode)
                            .map((a) => (
                              <li key={a.id} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono text-[11px] text-[var(--text-secondary)]">{a.referenceNo}</span>
                                  <span className="font-medium capitalize text-[var(--accent)]">{a.status.replace(/_/g, ' ')}</span>
                                </div>
                                <p className="mt-1 font-medium text-[var(--text-primary)]">{a.applicantName}</p>
                                <p className="mt-0.5 text-[var(--text-secondary)]">
                                  {a.nationality} · {a.referringAgentCode}
                                </p>
                              </li>
                            ))}
                        </ul>
                        <div className="hidden overflow-x-auto md:block">
                        <table className="w-full min-w-[460px] border-collapse text-left text-xs">
                          <thead>
                            <tr className="ds-row border-b border-[var(--border-subtle)] bg-[var(--bg-page)] uppercase text-[var(--text-secondary)]">
                              <th className="ds-cell">Ref</th>
                              <th className="ds-cell">Applicant</th>
                              <th className="ds-cell">Country</th>
                              <th className="ds-cell">Agent Code</th>
                              <th className="ds-cell">Stage</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--border-subtle)]">
                            {applications
                              .filter((a) => a.referringAgentCode)
                              .map((a) => (
                                <tr key={a.id} className="ds-row">
                                  <td className="ds-cell font-mono">{a.referenceNo}</td>
                                  <td className="ds-cell font-medium text-[var(--text-primary)]">{a.applicantName}</td>
                                  <td className="ds-cell text-[var(--text-secondary)]">{a.nationality}</td>
                                  <td className="ds-cell font-mono text-[var(--accent)]">{a.referringAgentCode}</td>
                                  <td className="ds-cell capitalize">{a.status.replace(/_/g, ' ')}</td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                        </div>
                      </div>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!agentStudentName.trim()) return;
                        const prog = PROGRAMMES.find((p) => p.slug === agentStudentProg) ?? PROGRAMMES[0];
                        const refNo = `APP-2026-${Math.floor(1000 + Math.random() * 8999)}`;
                        setApplications((prev) => [
                          {
                            id: `app-${Date.now()}`,
                            referenceNo: refNo,
                            applicantName: agentStudentName.trim(),
                            preferredName: agentStudentName.trim().split(' ')[0],
                            nationality: agentStudentCountry,
                            applicantType: 'International',
                            programmeSlug: prog.slug,
                            programmeTitle: prog.title,
                            intake: 'September 2027',
                            studyMode: 'On Campus',
                            status: 'submitted',
                            offerExpiryIso: '2027-08-01T23:59:59Z',
                            depositPaidViaBillplz: false,
                            documentsComplete: false,
                            emgsStage: 'Offer Letter',
                            referringAgentCode: 'AGT-NG-014',
                            submittedAt: new Date().toISOString().slice(0, 10),
                          },
                          ...prev,
                        ]);
                        appendAudit('Submitted student referral (attribution recorded)', refNo);
                        setAgentFeedback(`Recorded immutable referral ${refNo} under AGT-NG-014.`);
                        setAgentStudentName('');
                      }}
                      className="space-y-3 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-5"
                    >
                      <h3 className="font-serif text-xl text-[var(--text-primary)]">
                        Submit Application on Behalf (G04)
                      </h3>
                      <input
                        type="text"
                        required
                        value={agentStudentName}
                        onChange={(e) => setAgentStudentName(e.target.value)}
                        placeholder="Student passport full name (synthetic)"
                        className="min-h-[var(--control-h)] w-full border border-[var(--border-strong)] px-3 text-sm"
                      />
                      <select
                        aria-label="Referred student country"
                        value={agentStudentCountry}
                        onChange={(e) => setAgentStudentCountry(e.target.value)}
                        className="ds-control w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
                      >
                        {['Nigeria', 'Bangladesh', 'China', 'Indonesia', 'Pakistan', 'Sri Lanka', 'Uzbekistan'].map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <select
                        aria-label="Referred student programme"
                        value={agentStudentProg}
                        onChange={(e) => setAgentStudentProg(e.target.value)}
                        className="ds-control w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
                      >
                        {PROGRAMMES.slice(0, 20).map((p) => (
                          <option key={p.slug} value={p.slug}>{p.title}</option>
                        ))}
                      </select>
                      {agentFeedback && (
                        <p className="border border-[var(--text-primary)] bg-[var(--bg-page)] p-2.5 text-xs text-[var(--text-primary)]">
                          {agentFeedback}
                        </p>
                      )}
                      <button
                        type="submit"
                        className="inline-flex min-h-[var(--control-h)] w-full items-center justify-center gap-2 bg-[var(--accent-solid)] px-4 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
                      >
                        <UserPlus className="h-4 w-4" aria-hidden="true" />
                        Submit Referred Applicant
                      </button>
                    </form>
                  </div>
                </section>
              )}

              {/* ==================== ROLE 3: STUDENT (S01–S22, F3/F4/F7/F8/F9) ==================== */}
              {role === 'student' && (
                <section className="space-y-6">
                  {/* Top summary cards */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                      <p className="text-xs text-[var(--text-secondary)]">Today’s Classes</p>
                      <p className="mt-1 font-serif text-2xl tabular-nums text-[var(--text-primary)]">2</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">Next: 09:00 · Studio B2</p>
                    </div>
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                      <p className="text-xs text-[var(--text-secondary)]">Attendance</p>
                      <p className="mt-1 font-serif text-2xl tabular-nums text-[var(--text-primary)]">86%</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">Above 80% threshold</p>
                    </div>
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                      <p className="text-xs text-[var(--text-secondary)]">Current Balance</p>
                      <p className="mt-1 font-serif text-2xl tabular-nums text-[var(--accent)]">
                        {studentPaidSemester ? 'RM 0' : 'RM 4,500'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setBillplzPurpose('tuition');
                          setBillplzModalOpen(true);
                        }}
                        className="mt-1 text-xs font-medium text-[var(--accent)] underline"
                      >
                        {studentPaidSemester ? 'Receipt issued (S09)' : 'Pay via Billplz (S08)'}
                      </button>
                    </div>
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                      <p className="text-xs text-[var(--text-secondary)]">Hostel (S15)</p>
                      <p className="mt-1 font-serif text-2xl text-[var(--text-primary)]">Block C-408</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">USJ 1 Residence · Checked in</p>
                    </div>
                  </div>

                  {/* Journey F4: Interactive Module Registration with Prereq / Clash / Credit Validation */}
                  <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <h2 className="font-serif text-xl text-[var(--text-primary)]">
                          Semester Module Registration (S10 · Journey F4)
                        </h2>
                        <p className="text-xs text-[var(--text-secondary)]">
                          Completed prerequisites: SWE101, SWE201. Max semester load: 18 credits.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => switchRoleAndScreen('registrar', 'R04')}
                        className="text-xs font-medium text-[var(--accent)] underline"
                      >
                        Registrar Override Queue (R04)
                      </button>
                    </div>

                    <div className="mt-4 divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)]">
                      {AVAILABLE_MODULES.map((mod) => {
                        const isAdded = registeredModules.includes(mod.code);
                        const currentMods = registeredModules
                          .filter((c) => c !== mod.code)
                          .map((c) => AVAILABLE_MODULES.find((m) => m.code === c))
                          .filter((m): m is (typeof AVAILABLE_MODULES)[number] => Boolean(m))
                          .map((m) => ({
                            code: m.code,
                            credits: m.credits,
                            prerequisites: m.prereqs,
                            slotKey: m.slot,
                          }));
                        const check = validateModuleRegistration({
                          windowOpen: true,
                          completedModuleCodes: ['SWE101', 'SWE201'],
                          currentModules: currentMods,
                          targetModule: {
                            code: mod.code,
                            credits: mod.credits,
                            prerequisites: mod.prereqs,
                            slotKey: mod.slot,
                          },
                          maxCredits: 18,
                          registrarOverrideReason: registrarOverrideApproved
                            ? 'Approved by Registrar in R04'
                            : undefined,
                        });
                        return (
                          <div key={mod.code} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <p className="text-sm font-medium text-[var(--text-primary)]">
                                <span className="font-mono text-xs text-[var(--accent)]">{mod.code}</span> · {mod.title}
                              </p>
                              <p className="text-xs text-[var(--text-secondary)]">
                                {mod.slot} · {mod.credits} credits · {mod.lecturer}
                                {mod.prereqs.length > 0 ? ` · Prereq: ${mod.prereqs.join(', ')}` : ''}
                              </p>
                              {!isAdded && !check.allowed && (
                                <p className="mt-1 text-xs text-[var(--accent)]">
                                  Blocked: {check.errors.join(' ')}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {isAdded ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setRegisteredModules((prev) => prev.filter((c) => c !== mod.code))
                                  }
                                  className="min-h-[var(--control-h)] border border-[var(--text-primary)] px-3 text-xs font-medium text-[var(--text-primary)]"
                                >
                                  Drop Module
                                </button>
                              ) : check.allowed ? (
                                <button
                                  type="button"
                                  onClick={() => setRegisteredModules((prev) => [...prev, mod.code])}
                                  className="min-h-[var(--control-h)] bg-[var(--accent-solid)] px-3 text-xs font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
                                >
                                  Add Module
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setOverrideRequested(true)}
                                  className="min-h-[var(--control-h)] border border-[var(--accent)] px-3 text-xs font-medium text-[var(--accent)]"
                                >
                                  {overrideRequested ? 'Override Requested' : 'Request Registrar Override'}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Journey F6: Released-Only Results View (S06) + Requests (S13) */}
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                      <h3 className="font-serif text-xl text-[var(--text-primary)]">
                        Academic Results (S06 · Released Only)
                      </h3>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        Marks in entered, moderated, or approved stages remain hidden until officially released by the Registrar Results Board (R05).
                      </p>
                      <div className="mt-4 divide-y divide-[var(--border-subtle)]">
                        {resultsBatches.map((b) => {
                          const visible = canStudentViewResult(b.stage);
                          return (
                            <div key={b.id} className="flex items-center justify-between py-2.5 text-xs">
                              <div>
                                <p className="font-medium text-[var(--text-primary)]">{b.moduleCode} · {b.moduleName}</p>
                                <p className="text-[var(--text-secondary)]">Stage: {b.stage}</p>
                              </div>
                              <span className="font-mono font-semibold text-[var(--text-primary)]">
                                {visible ? `${b.meanScore}% (Released)` : 'Pending Board Release'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                      <h3 className="font-serif text-xl text-[var(--text-primary)]">
                        Requests &amp; APEL Claims (S13 / F7 / F9)
                      </h3>
                      <div className="mt-3 space-y-2">
                        {studentRequests.map((req) => (
                          <div key={req.id} className="border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs">
                            <div className="flex justify-between">
                              <span className="font-medium text-[var(--text-primary)]">{req.type}</span>
                              <span className="font-mono text-[var(--accent)]">{req.status}</span>
                            </div>
                            <p className="mt-1 text-[var(--text-secondary)]">{req.office} · SLA {req.deadline}</p>
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setStudentRequests((prev) => [
                            {
                              id: `REQ-${Math.floor(410 + Math.random() * 500)}`,
                              type: 'APEL (C) Credit Transfer Portfolio Claim',
                              office: 'Registry & APEL Panel',
                              deadline: '18 December 2026',
                              status: 'Submitted',
                            },
                            ...prev,
                          ]);
                          appendAudit('Submitted APEL (C) claim', 'AUC-2026-00417');
                        }}
                        className="mt-4 min-h-[var(--control-h)] border border-[var(--text-primary)] px-4 text-xs font-medium text-[var(--text-primary)]"
                      >
                        + Submit APEL / Transcript Request
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* ==================== ROLE 4: LECTURER (L01–L12, OFFLINE F5/F12) ==================== */}
              {role === 'lecturer' && (
                <section className="space-y-6">
                  <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                      <div>
                        <h2 className="font-serif text-2xl text-[var(--text-primary)]">
                          One-Tap Classroom Attendance (L04 · Journeys F5 &amp; F12)
                        </h2>
                        <p className="text-xs text-[var(--text-secondary)]">
                          SWE301 · Distributed Systems Architecture · Works when classroom Wi-Fi drops.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setOfflineMode((v) => !v)}
                          className={`inline-flex min-h-[var(--control-h)] items-center gap-1.5 border px-3 text-xs font-medium ${
                            offlineMode
                              ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent)]'
                              : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                          }`}
                        >
                          {offlineMode ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
                          {offlineMode ? 'Offline Classroom Mode ON' : 'Simulate Offline Wi-Fi'}
                        </button>
                        {offlineQueue.length > 0 && (
                          <button
                            type="button"
                            onClick={() => void handleSyncOfflineQueue()}
                            className="min-h-[var(--control-h)] bg-[var(--text-primary)] px-3 text-xs font-medium text-[var(--text-inverse)] hover:opacity-90"
                          >
                            Sync {offlineQueue.length} Queued Batch(es)
                          </button>
                        )}
                      </div>
                    </div>

                    {attendanceNotice && (
                      <p className="mt-4 border border-[var(--text-primary)] bg-[var(--bg-page)] p-3 text-xs text-[var(--text-primary)]">
                        {attendanceNotice}
                      </p>
                    )}

                    <div className="mt-4 divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)]">
                      {roster.map((st) => {
                        const standing = evaluateAttendanceStanding(st.priorPct, 100, 80);
                        return (
                          <div key={st.studentNo} className="flex items-center justify-between gap-3 p-3">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-[var(--text-primary)]">{st.name}</p>
                              <p className="text-xs text-[var(--text-secondary)]">
                                <span className="font-mono">{st.studentNo}</span> · Term avg{' '}
                                <span className={`tabular-nums font-medium ${standing.alertRequired ? 'text-[var(--accent)]' : ''}`}>
                                  {st.priorPct}%{standing.alertRequired ? ` (${standing.standing})` : ''}
                                </span>
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setRoster((prev) =>
                                  prev.map((row) =>
                                    row.studentNo === st.studentNo ? { ...row, present: !row.present } : row
                                  )
                                )
                              }
                              className={`min-h-[var(--control-h)] min-w-[96px] border px-3 text-xs font-semibold ${
                                st.present
                                  ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--text-inverse)]'
                                  : 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent)]'
                              }`}
                            >
                              {st.present ? 'Present' : 'Absent'}
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs tabular-nums text-[var(--text-secondary)]">
                        Marked Present: {roster.filter((r) => r.present).length} / {roster.length}
                      </p>
                      <button
                        type="button"
                        onClick={() => void handleSaveAttendance()}
                        className="min-h-[var(--control-h)] bg-[var(--accent-solid)] px-6 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
                      >
                        {offlineMode ? 'Save to Offline Queue (X06)' : 'Submit Attendance'}
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* ==================== ROLE 5: ADMISSIONS OFFICER (O01–O09) ==================== */}
              {role === 'admissions' && (
                <section className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
                    <h2 className="font-serif text-2xl text-[var(--text-primary)]">
                      Admissions Queue &amp; Offer Desk (O01–O04)
                    </h2>
                    <span className="text-xs tabular-nums text-[var(--text-secondary)]">
                      {applications.length} active files · Forward-only transitions enforced
                    </span>
                  </div>
                  <div className="mt-4">
                    <ul className="space-y-2 md:hidden">
                      {applications.map((app) => {
                        const nextStage: ApplicationStatus | null =
                          app.status === 'submitted'
                            ? 'under_review'
                            : app.status === 'under_review' || app.status === 'documents_requested'
                            ? 'offer_issued'
                            : app.status === 'deposit_paid'
                            ? 'visa_in_progress'
                            : app.status === 'visa_in_progress'
                            ? 'enrolled'
                            : null;
                        return (
                          <li key={app.id} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[11px] text-[var(--text-secondary)]">{app.referenceNo}</span>
                              <span className="font-medium capitalize text-[var(--accent)]">{app.status.replace(/_/g, ' ')}</span>
                            </div>
                            <p className="mt-1 font-medium text-[var(--text-primary)]">{app.applicantName}</p>
                            <p className="mt-0.5 text-[var(--text-secondary)]">{app.nationality}</p>
                            <p className="mt-1 text-[var(--text-primary)]">{app.programmeTitle}</p>
                            <p className="text-[11px] text-[var(--text-secondary)]">
                              {app.intake} · {app.referringAgentCode || 'Direct'}
                            </p>
                            {nextStage ? (
                              <button
                                type="button"
                                onClick={() => advanceAppStatus(app.id, nextStage)}
                                className="ds-control mt-2 w-full border border-[var(--text-primary)] px-3 text-xs font-medium text-[var(--text-primary)]"
                              >
                                Move to {nextStage.replace(/_/g, ' ')}
                              </button>
                            ) : (
                              <p className="mt-2 text-[var(--text-secondary)]">Awaiting applicant / Billplz</p>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                    <div className="hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="ds-row border-b border-[var(--border-subtle)] bg-[var(--bg-page)] uppercase text-[var(--text-secondary)]">
                          <th className="ds-cell">Ref</th>
                          <th className="ds-cell">Applicant</th>
                          <th className="ds-cell">Programme &amp; Intake</th>
                          <th className="ds-cell">Stage</th>
                          <th className="ds-cell">Agent Ref</th>
                          <th className="ds-cell text-right">Next Forward Step</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {applications.map((app) => {
                          const nextStage: ApplicationStatus | null =
                            app.status === 'submitted'
                              ? 'under_review'
                              : app.status === 'under_review' || app.status === 'documents_requested'
                                ? 'offer_issued'
                                : app.status === 'deposit_paid'
                                  ? 'visa_in_progress'
                                  : app.status === 'visa_in_progress'
                                    ? 'enrolled'
                                    : null;
                          return (
                            <tr key={app.id} className="ds-row hover:bg-[var(--bg-surface-alt)]">
                              <td className="ds-cell font-mono">{app.referenceNo}</td>
                              <td className="ds-cell">
                                <p className="font-medium text-[var(--text-primary)]">{app.applicantName}</p>
                                <p className="text-[11px] text-[var(--text-secondary)]">{app.nationality}</p>
                              </td>
                              <td className="ds-cell">
                                <p className="text-[var(--text-primary)]">{app.programmeTitle}</p>
                                <p className="text-[11px] text-[var(--text-secondary)]">{app.intake}</p>
                              </td>
                              <td className="ds-cell capitalize font-medium text-[var(--accent)]">
                                {app.status.replace(/_/g, ' ')}
                              </td>
                              <td className="ds-cell font-mono text-[var(--text-secondary)]">
                                {app.referringAgentCode || 'Direct'}
                              </td>
                              <td className="ds-cell text-right">
                                {nextStage ? (
                                  <button
                                    type="button"
                                    onClick={() => advanceAppStatus(app.id, nextStage)}
                                    className="ds-control border border-[var(--text-primary)] px-3 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--text-inverse)]"
                                  >
                                    Move to {nextStage.replace(/_/g, ' ')}
                                  </button>
                                ) : (
                                  <span className="text-[var(--text-secondary)]">Awaiting applicant / Billplz</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    </div>
                  </div>
                </section>
              )}

              {/* ==================== ROLE 6: REGISTRAR (R01–R12, 200-ROW TABLE + RESULTS BOARD) ==================== */}
              {role === 'registrar' && (
                <section className="space-y-6">
                  {/* Results Board (R05 · Journey F6) + Override approval (R04) */}
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-8">
                      <h2 className="font-serif text-xl text-[var(--text-primary)]">
                        Results Board (R05 · Journey F6)
                      </h2>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        Pipeline: entered -&gt; moderated -&gt; approved -&gt; released. Releasing updates Student Screen S06 immediately.
                      </p>
                      <div className="mt-4 divide-y divide-[var(--border-subtle)]">
                        {resultsBatches.map((b) => (
                          <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                            <div>
                              <p className="font-medium text-[var(--text-primary)]">
                                {b.moduleCode} · {b.moduleName} ({b.studentCount} students)
                              </p>
                              <p className="text-[var(--text-secondary)]">
                                Lecturer: {b.lecturer} · Mean {b.meanScore}% · Stage:{' '}
                                <strong className="uppercase text-[var(--accent)]">{b.stage}</strong>
                              </p>
                            </div>
                            {b.stage !== 'released' ? (
                              <button
                                type="button"
                                onClick={() => handleAdvanceResultBatch(b.id)}
                                className="min-h-[var(--control-h)] bg-[var(--accent-solid)] px-3 text-xs font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
                              >
                                Advance Stage
                              </button>
                            ) : (
                              <span className="font-mono text-[var(--text-primary)]">Released to Students</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-4">
                      <h3 className="font-serif text-xl text-[var(--text-primary)]">
                        Registration Overrides (R04)
                      </h3>
                      <p className="mt-2 text-xs text-[var(--text-secondary)]">
                        Student AUC-2026-00417 prerequisite/clash override control:
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setRegistrarOverrideApproved((v) => !v);
                          appendAudit('Toggled registration override approval', 'AUC-2026-00417');
                        }}
                        className="mt-4 min-h-[var(--control-h)] w-full border border-[var(--text-primary)] bg-[var(--bg-page)] px-4 text-xs font-medium text-[var(--text-primary)]"
                      >
                        {registrarOverrideApproved
                          ? 'Override Approved (Click to Revoke)'
                          : 'Approve Prerequisite/Clash Override'}
                      </button>
                    </div>
                  </div>

                  {/* High-Density 200-Row Student Directory (R02) + 360 Inspector (R03) */}
                  <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                    <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h2 className="font-serif text-xl text-[var(--text-primary)]">
                          Student Records Register (R02 · {REGISTRAR_200_STUDENTS.length} Synthetic Rows)
                        </h2>
                        <p className="text-xs text-[var(--text-secondary)]">
                          Built for high-volume registrar review without fatigue. Click any row for 360 inspection.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="search"
                          value={regSearch}
                          onChange={(e) => {
                            setRegSearch(e.target.value);
                            setRegPage(1);
                          }}
                          placeholder="Search student no, name, programme..."
                          className="ds-control border border-[var(--border-strong)] px-3 text-xs"
                        />
                        <select
                          aria-label="Filter students by nationality"
                          value={regNationality}
                          onChange={(e) => {
                            setRegNationality(e.target.value);
                            setRegPage(1);
                          }}
                          className="ds-control border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 text-xs"
                        >
                          <option value="All">All Nationalities</option>
                          {['Malaysia', 'Nigeria', 'China', 'Bangladesh', 'Indonesia', 'Pakistan', 'Sri Lanka', 'Uzbekistan'].map((n) => (
                            <option key={n} value={n}>{n}</option>
                          ))}
                        </select>
                        <select
                          aria-label="Filter students by status"
                          value={regStatus}
                          onChange={(e) => {
                            setRegStatus(e.target.value);
                            setRegPage(1);
                          }}
                          className="ds-control border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 text-xs"
                        >
                          <option value="All">All Statuses</option>
                          <option value="Active">Active</option>
                          <option value="Probation">Probation</option>
                          <option value="Deferred">Deferred</option>
                          <option value="Graduating">Graduating</option>
                        </select>
                      </div>
                    </div>

                    <div id="registrar-table" className="mt-4">
                      <ul className="space-y-2 md:hidden">
                        {pagedStudents.map((st) => (
                          <li key={st.studentNo}>
                            <button
                              type="button"
                              onClick={() => setSelectedStudent(st)}
                              className={`w-full border p-3 text-left text-xs ${
                                selectedStudent.studentNo === st.studentNo
                                  ? 'border-[var(--accent-solid)] bg-[var(--accent-tint)]'
                                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-[11px] text-[var(--text-secondary)]">{st.studentNo}</span>
                                <span className="font-medium text-[var(--accent)]">{st.status}</span>
                              </div>
                              <p className="mt-1 font-medium text-[var(--text-primary)]">{st.passportName}</p>
                              <p className="mt-0.5 text-[var(--text-secondary)]">{st.programme}</p>
                              <dl className="mt-2 grid grid-cols-3 gap-2 tabular-nums">
                                <div>
                                  <dt className="text-[10px] uppercase tracking-wide text-[var(--text-secondary)]">Att %</dt>
                                  <dd className={st.attendancePct < 80 ? 'font-semibold text-[var(--danger-fg)]' : 'text-[var(--text-primary)]'}>{st.attendancePct}%</dd>
                                </div>
                                <div>
                                  <dt className="text-[10px] uppercase tracking-wide text-[var(--text-secondary)]">GPA</dt>
                                  <dd className="text-[var(--text-primary)]">{st.gpa}</dd>
                                </div>
                                <div>
                                  <dt className="text-[10px] uppercase tracking-wide text-[var(--text-secondary)]">Balance</dt>
                                  <dd className="text-[var(--text-primary)]">{st.balanceLabel}</dd>
                                </div>
                              </dl>
                            </button>
                          </li>
                        ))}
                      </ul>
                      <div className="hidden overflow-x-auto md:block">
                      <table
                        data-testid="registrar-student-table"
                        className="w-full min-w-[740px] border-collapse text-left text-xs"
                      >
                        <thead>
                          <tr className="ds-row border-b border-[var(--border-subtle)] bg-[var(--bg-page)] uppercase text-[var(--text-secondary)]">
                            {regColumnVisible('studentNo') && <th className="ds-cell whitespace-nowrap">Student No</th>}
                            {regColumnVisible('name') && <th className="ds-cell whitespace-nowrap">Name</th>}
                            {regColumnVisible('country') && <th className="ds-cell whitespace-nowrap">Country</th>}
                            {regColumnVisible('programme') && <th className="ds-cell whitespace-nowrap">Programme</th>}
                            {regColumnVisible('att') && <th className="ds-cell whitespace-nowrap text-right">Att %</th>}
                            {regColumnVisible('gpa') && <th className="ds-cell whitespace-nowrap text-right">GPA</th>}
                            {regColumnVisible('balance') && <th className="ds-cell whitespace-nowrap text-right">Balance</th>}
                            {regColumnVisible('status') && <th className="ds-cell whitespace-nowrap">Status</th>}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-subtle)]">
                          {pagedStudents.map((st) => (
                            <tr
                              key={st.studentNo}
                              onClick={() => setSelectedStudent(st)}
                              className={`ds-row cursor-pointer hover:bg-[var(--accent-tint)] ${
                                selectedStudent.studentNo === st.studentNo ? 'bg-[var(--accent-tint)]' : ''
                              }`}
                            >
                              {regColumnVisible('studentNo') && <td className="ds-cell whitespace-nowrap font-mono">{st.studentNo}</td>}
                              {regColumnVisible('name') && <td className="ds-cell whitespace-nowrap font-medium text-[var(--text-primary)]">{st.passportName}</td>}
                              {regColumnVisible('country') && <td className="ds-cell whitespace-nowrap text-[var(--text-secondary)]">{st.nationality}</td>}
                              {regColumnVisible('programme') && <td className="ds-cell whitespace-nowrap text-[var(--text-secondary)]">{st.programme}</td>}
                              {regColumnVisible('att') && (
                                <td className={`ds-cell whitespace-nowrap text-right tabular-nums ${st.attendancePct < 80 ? 'font-semibold text-[var(--danger-fg)]' : ''}`}>
                                  {st.attendancePct}%
                                </td>
                              )}
                              {regColumnVisible('gpa') && <td className="ds-cell whitespace-nowrap text-right tabular-nums">{st.gpa}</td>}
                              {regColumnVisible('balance') && <td className="ds-cell whitespace-nowrap text-right tabular-nums">{st.balanceLabel}</td>}
                              {regColumnVisible('status') && <td className="ds-cell whitespace-nowrap">{st.status}</td>}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      </div>
                    </div>

                    <ListToolbar
                      scrollTargetId="registrar-table"
                      showColumnsOnMobile={false}
                      from={(regPage - 1) * pageSize + 1}
                      to={Math.min(regPage * pageSize, filteredStudents.length)}
                      total={filteredStudents.length}
                      page={regPage}
                      totalPages={totalRegPages}
                      pageSize={pageSize}
                      onPageSizeChange={(size) => {
                        setRegPageSize(size);
                        setRegPage(1);
                      }}
                      onPrev={() => setRegPage((p) => Math.max(1, p - 1))}
                      onNext={() => setRegPage((p) => Math.min(totalRegPages, p + 1))}
                      columns={regColumns.map((column) => ({
                        ...column,
                        visible: regColumnVisible(column.id),
                        onToggle: () => toggleRegColumn(column.id),
                      }))}
                    />

                    {/* Selected Student 360 Summary (R03) */}
                    <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
                      <p className="font-mono text-xs text-[var(--accent)]">STUDENT RECORD 360 (R03)</p>
                      <div className="mt-2 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                        <div>
                          <p className="text-[var(--text-secondary)]">Passport / Preferred Name</p>
                          <p className="font-medium text-[var(--text-primary)]">
                            {selectedStudent.passportName} ({selectedStudent.preferredName})
                          </p>
                        </div>
                        <div>
                          <p className="text-[var(--text-secondary)]">Contact &amp; Selangor Address (Synthetic)</p>
                          <p className="text-[var(--text-primary)]">{selectedStudent.phone} · {selectedStudent.address}</p>
                        </div>
                        <div>
                          <p className="text-[var(--text-secondary)]">Referral Attribution / Visa Expiry</p>
                          <p className="text-[var(--text-primary)]">
                            Agent: {selectedStudent.referringAgent || 'Direct'} · Visa: {selectedStudent.visaExpiry || 'Malaysian'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* ==================== ROLE 7: FINANCE OFFICER (F01–F10) ==================== */}
              {role === 'finance' && (
                <section className="space-y-6">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                      <p className="text-xs text-[var(--text-secondary)]">Malaysian Ledger (RM)</p>
                      <p className="mt-1 font-serif text-2xl tabular-nums text-[var(--text-primary)]">RM 4.82M</p>
                    </div>
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                      <p className="text-xs text-[var(--text-secondary)]">International Ledger (USD)</p>
                      <p className="mt-1 font-serif text-2xl tabular-nums text-[var(--text-primary)]">USD 1.36M</p>
                    </div>
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                      <p className="text-xs text-[var(--text-secondary)]">Billplz Reconciled</p>
                      <p className="mt-1 font-serif text-2xl tabular-nums text-[var(--text-primary)]">99.4%</p>
                    </div>
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                      <p className="text-xs text-[var(--text-secondary)]">Pending Refunds</p>
                      <p className="mt-1 font-serif text-2xl tabular-nums text-[var(--accent)]">
                        {refunds.filter((r) => r.status !== 'Approved').length}
                      </p>
                    </div>
                  </div>

                  <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="font-serif text-xl text-[var(--text-primary)]">
                        Refund Approvals (F05) &amp; General Ledger Export (F08)
                      </h2>
                      <button
                        type="button"
                        onClick={() =>
                          exportCsv(
                            'auc-one-gl-journal-2026.csv',
                            ['Reference', 'Student', 'Amount', 'GatewayEvidence', 'Status'],
                            refunds.map((r) => [r.id, r.student, r.amount, r.evidence, r.status])
                          )
                        }
                        className="inline-flex min-h-[var(--control-h)] items-center gap-1.5 border border-[var(--text-primary)] px-4 text-xs font-medium text-[var(--text-primary)]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        Export GL Journal CSV
                      </button>
                    </div>
                    <div className="mt-4 divide-y divide-[var(--border-subtle)]">
                      {refunds.map((r) => (
                        <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
                          <div>
                            <p className="font-medium text-[var(--text-primary)]">
                              {r.id} · {r.student} · <span className="tabular-nums">{r.amount}</span>
                            </p>
                            <p className="text-[var(--text-secondary)]">{r.reason} · Stored evidence: {r.evidence}</p>
                          </div>
                          {r.status === 'Pending Approval' ? (
                            <button
                              type="button"
                              onClick={() => {
                                setRefunds((prev) =>
                                  prev.map((x) => (x.id === r.id ? { ...x, status: 'Approved' } : x))
                                );
                                appendAudit('Approved student refund with gateway evidence', r.id);
                              }}
                              className="min-h-[var(--control-h)] bg-[var(--accent-solid)] px-4 text-xs font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
                            >
                              Approve Refund
                            </button>
                          ) : (
                            <span className="font-mono text-[var(--text-primary)]">Approved</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* ==================== ROLE 8: HR OFFICER (H01–H09, F10) ==================== */}
              {role === 'hr' && (
                <section className="space-y-6">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                      <p className="text-xs text-[var(--text-secondary)]">Academic Staff</p>
                      <p className="mt-1 font-serif text-2xl tabular-nums text-[var(--text-primary)]">390</p>
                    </div>
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                      <p className="text-xs text-[var(--text-secondary)]">Professional Staff</p>
                      <p className="mt-1 font-serif text-2xl tabular-nums text-[var(--text-primary)]">92</p>
                    </div>
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                      <p className="text-xs text-[var(--text-secondary)]">Contracts Expiring ≤60d</p>
                      <p className="mt-1 font-serif text-2xl tabular-nums text-[var(--accent)]">7</p>
                    </div>
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                      <p className="text-xs text-[var(--text-secondary)]">Pending Leave (H04)</p>
                      <p className="mt-1 font-serif text-2xl tabular-nums text-[var(--text-primary)]">
                        {leaveRequests.filter((l) => l.status === 'Pending').length}
                      </p>
                    </div>
                  </div>

                  <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                    <h2 className="font-serif text-xl text-[var(--text-primary)]">
                      Staff Leave Queue (H04 -&gt; H01 · Journey F10)
                    </h2>
                    <div className="mt-4 divide-y divide-[var(--border-subtle)]">
                      {leaveRequests.map((lv) => (
                        <div key={lv.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
                          <div>
                            <p className="font-medium text-[var(--text-primary)]">{lv.staff} · {lv.dept}</p>
                            <p className="text-[var(--text-secondary)]">{lv.type} · {lv.dates}</p>
                          </div>
                          {lv.status === 'Pending' ? (
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setLeaveRequests((prev) =>
                                    prev.map((x) => (x.id === lv.id ? { ...x, status: 'Approved' } : x))
                                  );
                                  appendAudit('Approved staff leave request', lv.id);
                                }}
                                className="min-h-[var(--control-h)] bg-[var(--text-primary)] px-3 text-xs font-medium text-[var(--text-inverse)] hover:opacity-90"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setLeaveRequests((prev) =>
                                    prev.map((x) => (x.id === lv.id ? { ...x, status: 'Rejected' } : x))
                                  )
                                }
                                className="min-h-[var(--control-h)] border border-[var(--accent)] px-3 text-xs font-medium text-[var(--accent)]"
                              >
                                Decline
                              </button>
                            </div>
                          ) : (
                            <span className="font-mono text-[var(--text-primary)]">{lv.status}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* ==================== ROLE 9: MANAGEMENT (M01–M08, STRICTLY READ-ONLY, F11) ==================== */}
              {role === 'management' && (
                <section className="space-y-6">
                  <div className="border border-[var(--accent)] bg-[var(--accent-tint)] p-5">
                    <p className="font-mono text-xs text-[var(--accent)]">
                      INSTANT LEADERSHIP QUERY · REPLACES 3 DAYS OF MANUAL SPREADSHEETS (B1)
                    </p>
                    <h2 className="mt-1 font-serif text-2xl text-[var(--text-primary)]">
                      Nigerian applicants at Offer / Deposit stage for September 2027:{' '}
                      <span className="tabular-nums text-[var(--accent)]">{nigeriaSeptOffers}</span>
                    </h2>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      Computed live from unified Admissions &amp; Billplz system of record · Owner: Admissions Office · Updated live.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                      <p className="text-xs text-[var(--text-secondary)]">Total Enrolment</p>
                      <p className="mt-1 font-serif text-2xl tabular-nums text-[var(--text-primary)]">3,276</p>
                    </div>
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                      <p className="text-xs text-[var(--text-secondary)]">International Share</p>
                      <p className="mt-1 font-serif text-2xl tabular-nums text-[var(--text-primary)]">50.4%</p>
                    </div>
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                      <p className="text-xs text-[var(--text-secondary)]">Attendance Exceptions</p>
                      <p className="mt-1 font-serif text-2xl tabular-nums text-[var(--accent)]">
                        {REGISTRAR_200_STUDENTS.filter((s) => s.attendancePct < 80).length}
                      </p>
                    </div>
                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                      <p className="text-xs text-[var(--text-secondary)]">Board Pack (M08)</p>
                      <button
                        type="button"
                        onClick={() =>
                          exportCsv(
                            'auc-one-board-pack-2026.csv',
                            ['Metric', 'Value', 'Owner'],
                            [
                              ['Total Enrolled Students', '3276', 'Registrar'],
                              ['Nigerian Sept 2027 Offer Stage', String(nigeriaSeptOffers), 'Admissions'],
                              ['Billplz Reconciliation Rate', '99.4%', 'Finance'],
                            ]
                          )
                        }
                        className="mt-2 inline-flex min-h-[var(--control-h)] items-center gap-1.5 bg-[var(--text-primary)] px-3 text-xs font-medium text-[var(--text-inverse)] hover:opacity-90"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        Export CSV
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
                    <span className="text-[var(--text-secondary)]">
                      Management dashboards are strictly read-only by governance design.
                    </span>
                    <button
                      type="button"
                      onClick={() => setStateMode('denied')}
                      className="min-h-[var(--control-h)] border border-[var(--accent)] px-3 text-xs font-medium text-[var(--accent)]"
                    >
                      Test Write Guard (Triggers X07)
                    </button>
                  </div>
                </section>
              )}

              {/* ==================== ROLE 10: ADMINISTRATOR (D01–D10) ==================== */}
              {role === 'admin' && (
                <section className="space-y-6">
                  <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                    <h2 className="font-serif text-xl text-[var(--text-primary)]">
                      System Integrations Health (D04 · Visible Status, Failure Behaviour &amp; Named Owner)
                    </h2>
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {[
                        { name: 'Billplz Hosted Gateway', status: 'Healthy', owner: 'Siti Mariam (Finance)', failure: 'Webhook retries 5x + manual reconciliation alert' },
                        { name: 'EMGS Visa Sync', status: 'Healthy', owner: 'Hafizah (Admissions)', failure: 'Queues stage update; student sees last verified timestamp' },
                        { name: 'Google Workspace (8 APIs)', status: workspaceToken ? 'Connected' : 'Ready (OAuth)', owner: 'Lim Wei Jian (IT)', failure: 'Explicit retry prompt; zero token storage' },
                        { name: 'Accounting GL Export', status: 'Healthy', owner: 'Siti Mariam (Finance)', failure: 'Validates balanced double-entry before CSV download' },
                        { name: 'Payroll Monthly Export', status: 'Healthy', owner: 'Vigneswaran (HR)', failure: 'Blocks export if unapproved leave conflicts exist' },
                        { name: 'LMS & Campus Access', status: 'Healthy', owner: 'Lim Wei Jian (IT)', failure: 'Graceful cache fallback for timetables & door passes' },
                      ].map((intg) => (
                        <div key={intg.name} className="border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 text-xs">
                          <div className="flex justify-between">
                            <span className="font-semibold text-[var(--text-primary)]">{intg.name}</span>
                            <span className="font-mono text-[var(--accent)]">{intg.status}</span>
                          </div>
                          <p className="mt-1 text-[var(--text-secondary)]">Owner: {intg.owner}</p>
                          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">On failure: {intg.failure}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* ==================== ROLE 11: AUDITOR (U01–U04, STRICTLY READ-ONLY) ==================== */}
              {(role === 'auditor' || role === 'admin') && (
                <section className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-serif text-xl text-[var(--text-primary)]">
                        Immutable Audit Trail &amp; PDPA Evidence ({role === 'auditor' ? 'U02 Read-Only' : 'D05'})
                      </h2>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Records actor, role, timestamp, IP, and target for every write across AUC One.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        exportCsv(
                          'auc-one-audit-evidence.csv',
                          ['ID', 'Actor', 'Role', 'Action', 'Target', 'Timestamp', 'IP'],
                          auditLog.map((a) => [a.id, a.actor, a.role, a.action, a.target, a.at, a.ip])
                        )
                      }
                      className="inline-flex min-h-[var(--control-h)] items-center gap-1.5 border border-[var(--text-primary)] px-3 text-xs font-medium text-[var(--text-primary)]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Export MQA / PDPA Audit CSV
                    </button>
                  </div>
                  <div className="mt-4">
                    <ul className="space-y-2 md:hidden">
                      {auditLog.map((row) => (
                        <li key={row.id} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] text-[var(--text-secondary)]">{row.at}</span>
                            <span className="font-mono text-[11px] text-[var(--accent)]">{row.ip}</span>
                          </div>
                          <p className="mt-1 font-medium text-[var(--text-primary)]">
                            {row.actor} ({row.role})
                          </p>
                          <p className="mt-0.5 text-[var(--text-primary)]">{row.action}</p>
                          <p className="mt-0.5 break-all font-mono text-[11px] text-[var(--text-secondary)]">{row.target}</p>
                        </li>
                      ))}
                    </ul>
                    <div className="hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="ds-row border-b border-[var(--border-subtle)] bg-[var(--bg-page)] uppercase text-[var(--text-secondary)]">
                          <th className="ds-cell">Time</th>
                          <th className="ds-cell">Actor &amp; Role</th>
                          <th className="ds-cell">Action</th>
                          <th className="ds-cell">Target</th>
                          <th className="ds-cell">IP</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {auditLog.map((row) => (
                          <tr key={row.id} className="ds-row">
                            <td className="ds-cell font-mono text-[var(--text-secondary)]">{row.at}</td>
                            <td className="ds-cell font-medium text-[var(--text-primary)]">{row.actor} ({row.role})</td>
                            <td className="ds-cell text-[var(--text-primary)]">{row.action}</td>
                            <td className="ds-cell font-mono text-[var(--accent)]">{row.target}</td>
                            <td className="ds-cell font-mono text-[var(--text-secondary)]">{row.ip}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    </div>
                  </div>
                </section>
              )}
            </>
          )}
        </main>
      </div>

      {/* BILLPLZ HOSTED CHECKOUT HANDOFF MODAL (ZERO CARD FIELDS) */}
      {billplzModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="billplz-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div className="w-full max-w-md border border-[var(--text-primary)] bg-[var(--bg-surface)] p-6">
            <div className="flex items-start justify-between">
              <p className="font-mono text-xs text-[var(--accent)]">BILLPLZ HOSTED CHECKOUT HANDOFF</p>
              <button type="button" onClick={() => setBillplzModalOpen(false)} aria-label="Close">
                <X className="h-5 w-5 text-[var(--text-secondary)]" />
              </button>
            </div>
            <h3 id="billplz-title" className="mt-2 font-serif text-2xl text-[var(--text-primary)]">
              {billplzPurpose === 'deposit' ? 'Enrolment Deposit · RM 3,000' : 'Semester Tuition · RM 4,500'}
            </h3>
            <p className="mt-2 text-xs text-[var(--text-secondary)] leading-relaxed">
              You are being handed off to Billplz’s external FPX &amp; payment checkout page. AUC One never displays a card form and never touches or stores card numbers.
            </p>
            <div className="mt-4 border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs">
              <p><strong>Merchant:</strong> ALFA University College Sdn. Bhd.</p>
              <p className="mt-1"><strong>Reference:</strong> {billplzPurpose === 'deposit' ? activeApplication.referenceNo : 'INV-2026-S2-00417'}</p>
              <p className="mt-1"><strong>Webhook Callback:</strong> Reconciles ledger automatically on confirmation.</p>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setBillplzModalOpen(false)}
                className="min-h-[var(--control-h)] border border-[var(--border-strong)] px-4 text-sm text-[var(--text-primary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBillplzConfirm}
                className="min-h-[var(--control-h)] bg-[var(--accent-solid)] px-5 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
              >
                Simulate Billplz Paid Webhook
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 134 SCREENS + 22 MODULES + 12 JOURNEYS COVERAGE DRAWER */}
      {showCoverageDrawer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="AUC One Complete Screen, Module and Journey Map"
          className="fixed inset-0 z-50 flex justify-end bg-black/50"
        >
          <div className="h-full w-full max-w-2xl overflow-y-auto bg-[var(--bg-surface)] p-6">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div>
                <p className="font-mono text-xs text-[var(--accent)]">COMPLETE PLATFORM COVERAGE</p>
                <h2 className="font-serif text-2xl text-[var(--text-primary)]">
                  134 Screens · 22 Modules · 12 Core Journeys
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowCoverageDrawer(false)}
                className="min-h-[var(--control-h)] min-w-[var(--control-h)] border border-[var(--border-strong)] flex items-center justify-center"
                aria-label="Close drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                12 Core End-to-End Journeys (F1–F12)
              </h3>
              <div className="mt-3 space-y-2">
                {CORE_JOURNEYS_12.map((j) => (
                  <div key={j.id} className="border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {j.id}. {j.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => jumpToScreen(j.screens[0])}
                        className="font-medium text-[var(--accent)] underline"
                      >
                        Launch ({j.screens[0]})
                      </button>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
                      {j.screens.join(' -> ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                22 Platform Modules (B4)
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {MODULES_22.map((m) => (
                  <div key={m.id} className="border border-[var(--border-subtle)] p-2.5 text-xs">
                    <span className="font-mono text-[var(--accent)]">#{m.id}</span>{' '}
                    <strong className="text-[var(--text-primary)]">{m.name}</strong>
                    <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">{m.summary}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                All {ALL_SCREENS_134.length} Screens (Click Any to Jump)
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {ALL_SCREENS_134.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => jumpToScreen(sc.id)}
                    className="border border-[var(--border-subtle)] px-2.5 py-2 text-left text-[11px] hover:border-[var(--accent)]"
                  >
                    <span className="font-mono font-semibold text-[var(--accent)]">{sc.id}</span>{' '}
                    <span className="text-[var(--text-primary)]">{sc.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Keep unused icon imports clean if referenced in future screens
export { AlertTriangle, CheckCircle2, Clock, FileCheck2, HelpCircle, Shield, ShieldAlert };
