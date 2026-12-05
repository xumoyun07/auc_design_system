import type { ApplicationStatus, ResultStage } from '../utils/rules';

export type RoleId =
  | 'applicant'
  | 'agent'
  | 'student'
  | 'lecturer'
  | 'admissions'
  | 'registrar'
  | 'finance'
  | 'hr'
  | 'management'
  | 'admin'
  | 'auditor';

export interface RoleMeta {
  id: RoleId;
  label: string;
  labelMs: string;
  readOnly?: boolean;
  devicePriority: 'Phone first' | 'Desktop first, mobile read' | 'Both';
  syntheticPersona: string;
  personaEmail: string;
  description: string;
  defaultScreen: string;
}

export interface ScreenSpec {
  id: string;
  role: RoleId | 'shared';
  title: string;
  purpose: string;
  priority: 'Must' | 'Should' | 'Could';
  devices: string;
  moduleId: number;
}

export interface ModuleSpec {
  id: number;
  group: 'Admissions & Recruitment' | 'Student Lifecycle' | 'Money' | 'People & Operations';
  name: string;
  summary: string;
}

export interface JourneySpec {
  id: string;
  name: string;
  screens: string[];
  rolesCrossed: string;
  summary: string;
}

export interface StudentRow {
  studentNo: string;
  passportName: string;
  preferredName: string;
  nationality: string;
  isInternational: boolean;
  school: string;
  programme: string;
  intake: string;
  status: 'Active' | 'Probation' | 'Deferred' | 'Graduating';
  attendancePct: number;
  gpa: string;
  balanceLabel: string;
  currency: 'RM' | 'USD';
  balanceAmount: number;
  referringAgent: string | null; // Attribution only — ZERO commission fields
  visaExpiry: string | null;
  phone: string;
  address: string;
}

export interface MobileRationale {
  template: string;
  removed: string;
  merged: string;
  promoted: string;
  why: string;
}

export const ROLES: RoleMeta[] = [
  {
    id: 'applicant',
    label: 'Applicant',
    labelMs: 'Pemohon',
    devicePriority: 'Phone first',
    syntheticPersona: 'Chinedu Okafor',
    personaEmail: 'c.okafor.synthetic@example.org',
    description: 'Prospective student applying, uploading documents, accepting an offer, paying deposit via Billplz, and tracking EMGS visa.',
    defaultScreen: 'A02',
  },
  {
    id: 'agent',
    label: 'Agent',
    labelMs: 'Ejen',
    devicePriority: 'Phone first',
    syntheticPersona: 'Global Scholars Advisory (AGT-NG-014)',
    personaEmail: 'desk.agt014@example.org',
    description: 'Approved recruitment representative submitting student applications and tracking status. Referral attribution only — zero commission figures.',
    defaultScreen: 'G02',
  },
  {
    id: 'student',
    label: 'Student',
    labelMs: 'Pelajar',
    devicePriority: 'Phone first',
    syntheticPersona: 'Nur Aisyah binti Razak (AUC-2026-00417)',
    personaEmail: 'auc202600417@student.example.org',
    description: 'Enrolled student checking today’s timetable, attendance, results, registration, Billplz fee payment, requests, and hostel.',
    defaultScreen: 'S01',
  },
  {
    id: 'lecturer',
    label: 'Lecturer',
    labelMs: 'Pensyarah',
    devicePriority: 'Phone first',
    syntheticPersona: 'Dr. Kavitha Subramaniam',
    personaEmail: 'kavitha.s@staff.example.org',
    description: 'Academic staff marking offline-capable attendance, entering & moderating marks, and supervising postgraduates.',
    defaultScreen: 'L01',
  },
  {
    id: 'admissions',
    label: 'Admissions Officer',
    labelMs: 'Pegawai Kemasukan',
    devicePriority: 'Desktop first, mobile read',
    syntheticPersona: 'Hafizah binti Mohd Noor',
    personaEmail: 'admissions.desk@staff.example.org',
    description: 'Works application queue, verifies documents, builds offers with conditions, manages intakes, enquiries CRM, and agent attribution.',
    defaultScreen: 'O01',
  },
  {
    id: 'registrar',
    label: 'Registrar',
    labelMs: 'Pendaftar',
    devicePriority: 'Desktop first, mobile read',
    syntheticPersona: 'Tan Chee Keong',
    personaEmail: 'registry@staff.example.org',
    description: 'Owns 360 student records (200-row queue ready), registration overrides, results board, graduation list, transcripts, and MQA versions.',
    defaultScreen: 'R01',
  },
  {
    id: 'finance',
    label: 'Finance Officer',
    labelMs: 'Pegawai Kewangan',
    devicePriority: 'Desktop first, mobile read',
    syntheticPersona: 'Siti Mariam Yusof',
    personaEmail: 'bursary@staff.example.org',
    description: 'Manages RM & USD invoices, Billplz & bank transfer reconciliation, refunds with approval, PTPTN/sponsors, and GL export.',
    defaultScreen: 'F01',
  },
  {
    id: 'hr',
    label: 'HR Officer',
    labelMs: 'Pegawai Sumber Manusia',
    devicePriority: 'Desktop first, mobile read',
    syntheticPersona: 'Vigneswaran Selvam',
    personaEmail: 'hr@staff.example.org',
    description: 'Manages 390 academic & 90 professional staff records, contracts with expiry alerts, leave approvals, teaching workload, and payroll export.',
    defaultScreen: 'H01',
  },
  {
    id: 'management',
    label: 'Management',
    labelMs: 'Pengurusan',
    readOnly: true,
    devicePriority: 'Both',
    syntheticPersona: 'Prof. Dato’ Dr. Azhar bin Ismail (VC)',
    personaEmail: 'vc.office@staff.example.org',
    description: 'Read-only executive dashboards for Vice-Chancellor, Managing Director, and Deans: admissions funnel, finance KPIs, academic health.',
    defaultScreen: 'M01',
  },
  {
    id: 'admin',
    label: 'Administrator',
    labelMs: 'Pentadbir Sistem',
    devicePriority: 'Desktop first, mobile read',
    syntheticPersona: 'Lim Wei Jian (IT Lead)',
    personaEmail: 'sysadmin@staff.example.org',
    description: 'Configures users & additive roles, RBAC permissions matrix, EMGS/Billplz/LMS integrations, audit log, PDPA retention, and backups.',
    defaultScreen: 'D01',
  },
  {
    id: 'auditor',
    label: 'Auditor',
    labelMs: 'Juruaudit Dalaman',
    readOnly: true,
    devicePriority: 'Desktop first, mobile read',
    syntheticPersona: 'Farah Nadia Zainal (CIA)',
    personaEmail: 'internal.audit@staff.example.org',
    description: 'Read-only internal audit evidence search, access reviews, and exportable PDPA/MQA/financial control reports.',
    defaultScreen: 'U01',
  },
];

export const MODULES_22: ModuleSpec[] = [
  { id: 1, group: 'Admissions & Recruitment', name: 'Enquiries and CRM', summary: 'Lead capture by source and country with owner and follow-up dates.' },
  { id: 2, group: 'Admissions & Recruitment', name: 'Applications, offers and acceptance', summary: 'Timestamped forward-only pipeline from draft through deposit paid.' },
  { id: 3, group: 'Admissions & Recruitment', name: 'Visa cases (EMGS)', summary: 'Shared stage tracker from offer letter through eVAL, SEV, arrival, and student pass.' },
  { id: 4, group: 'Admissions & Recruitment', name: 'Agents and referral attribution', summary: 'Agent onboarding and immutable student referral link; zero commission data.' },
  { id: 5, group: 'Admissions & Recruitment', name: 'Programme catalogue', summary: '62 programmes with versioned MQA regulations per intake year.' },
  { id: 6, group: 'Student Lifecycle', name: 'Student record', summary: 'Single audited 360 record covering identity, visa, academic history, and finance.' },
  { id: 7, group: 'Student Lifecycle', name: 'Registration', summary: 'Semester module selection with prerequisites, clash checks, credit caps, and overrides.' },
  { id: 8, group: 'Student Lifecycle', name: 'Timetable, rooms and teaching load', summary: 'Classes, rooms, lecturers, and teaching hours synced to HR.' },
  { id: 9, group: 'Student Lifecycle', name: 'Attendance', summary: 'One-tap offline-capable mobile capture with automated low-attendance alerts.' },
  { id: 10, group: 'Student Lifecycle', name: 'Assessment, moderation, results, graduation', summary: 'Marks entry -> moderation -> results board -> release -> graduation eligibility.' },
  { id: 11, group: 'Student Lifecycle', name: 'Student requests', summary: 'SLA-tracked letters, transcripts, deferment, withdrawal, and appeals.' },
  { id: 12, group: 'Student Lifecycle', name: 'Postgraduate', summary: 'Supervision logs, milestones, proposal defence, viva, corrections, and grants.' },
  { id: 13, group: 'Student Lifecycle', name: 'APEL', summary: 'Prior experiential learning portfolio submission, assessor scoring, and credit award.' },
  { id: 14, group: 'Money', name: 'Fees, invoices, payments, refunds', summary: 'Dual RM/USD invoicing into one ledger currency, scholarships, and approved refunds.' },
  { id: 15, group: 'Money', name: 'Loans, sponsors and receivables', summary: 'PTPTN disbursements, corporate sponsors, ageing buckets, and GL journal export.' },
  { id: 16, group: 'Money', name: 'Online payment (Billplz)', summary: 'Hosted checkout handoff and webhook reconciliation; card data never touches AUC One.' },
  { id: 17, group: 'People & Operations', name: 'HR', summary: 'Staff contracts with expiry alerts, leave approvals, workload norms, and payroll export.' },
  { id: 18, group: 'People & Operations', name: 'Hostel', summary: 'Room inventory, student allocation, hostel billing, check-in and check-out.' },
  { id: 19, group: 'People & Operations', name: 'Documents and e-signature', summary: 'Versioned retention rules, sensitive document isolation, and soft-delete audits.' },
  { id: 20, group: 'People & Operations', name: 'Notifications', summary: 'In-app, email, and WhatsApp templates respecting explicit PDPA marketing consent.' },
  { id: 21, group: 'People & Operations', name: 'Audit trail and compliance', summary: 'Immutable write logs (user, role, time, IP, before/after) exportable for MQA/audit.' },
  { id: 22, group: 'People & Operations', name: 'Reporting and statutory returns', summary: 'Board pack, enrolment mix, conversion, finance ageing, and MOHE/MQA returns.' },
];

export const CORE_JOURNEYS_12: JourneySpec[] = [
  { id: 'F1', name: 'Application to enrolment', screens: ['A05', 'A06', 'A07', 'A08', 'A09', 'A10', 'A11', 'A12', 'A13', 'A14', 'S01'], rolesCrossed: 'Applicant -> Admissions -> Finance -> Student', summary: 'Complete mobile application in one sitting through offer, Billplz deposit, EMGS visa, and enrolment.' },
  { id: 'F2', name: 'Agent refers a student', screens: ['G11', 'G02', 'G04', 'G06', 'G05', 'G07'], rolesCrossed: 'Agent -> Admissions', summary: 'Agent onboarding, submitting on behalf of an applicant, document checklist, and immutable referral log (zero commission).' },
  { id: 'F3', name: 'Student pays fees', screens: ['S07', 'S08', 'S09'], rolesCrossed: 'Student -> Billplz -> Finance', summary: 'Review semester invoice, hand off to Billplz hosted checkout, receive reconciled receipt.' },
  { id: 'F4', name: 'Semester registration', screens: ['S10', 'S11', 'R04'], rolesCrossed: 'Student -> Registrar', summary: 'Select modules with prerequisite and clash checks; request Registrar override if needed.' },
  { id: 'F5', name: 'Attendance in class', screens: ['L04', 'S04', 'R01'], rolesCrossed: 'Lecturer -> Student -> Registrar', summary: 'One-tap class attendance updates student standing and raises Registrar exceptions below 80%.' },
  { id: 'F6', name: 'Results release', screens: ['L05', 'L06', 'R05', 'S06'], rolesCrossed: 'Lecturer -> Registrar -> Student', summary: 'Marks entered, moderated, approved by Results Board, then released to Student view.' },
  { id: 'F7', name: 'Transcript request', screens: ['S13', 'S14', 'R07'], rolesCrossed: 'Student -> Registrar', summary: 'Request official transcript, track SLA status, and issue verified Registry document.' },
  { id: 'F8', name: 'Hostel allocation', screens: ['S15', 'R04'], rolesCrossed: 'Student -> Registrar / Ops', summary: 'Check room allocation, hostel invoice line, and check-in record.' },
  { id: 'F9', name: 'APEL claim', screens: ['S13', 'R03', 'R05'], rolesCrossed: 'Student -> Registrar', summary: 'Submit prior learning portfolio claim, record on 360 student file, approve credits at board.' },
  { id: 'F10', name: 'Staff leave', screens: ['H04', 'H01'], rolesCrossed: 'Staff -> HR Officer', summary: 'Submit leave request and reconcile against teaching timetable and HR dashboard.' },
  { id: 'F11', name: 'Monthly leadership review', screens: ['M01', 'M02', 'M03', 'M07', 'M08'], rolesCrossed: 'Management (Read-only)', summary: 'Review admissions funnel, finance KPIs, exceptions, and export board pack.' },
  { id: 'F12', name: 'Offline attendance capture', screens: ['L04', 'X06'], rolesCrossed: 'Lecturer (Offline Recovery)', summary: 'Capture attendance without classroom Wi-Fi, queue safely in browser memory, and sync on reconnect.' },
];

// Complete 134 Screen Coverage Map from Part B Section 5
export const ALL_SCREENS_134: ScreenSpec[] = [
  // Applicant (18)
  { id: 'A01', role: 'applicant', title: 'Sign in and create account', purpose: 'Email OTP / Google access for applicants', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 2 },
  { id: 'A02', role: 'applicant', title: 'Applicant dashboard', purpose: 'Status, next action, deadlines', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 2 },
  { id: 'A03', role: 'applicant', title: 'Programme finder', purpose: 'Search 62 programmes, filters, shortlist', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 5 },
  { id: 'A04', role: 'applicant', title: 'Programme shortlist', purpose: 'Saved programmes side by side', priority: 'Should', devices: 'Phone first, then desktop', moduleId: 5 },
  { id: 'A05', role: 'applicant', title: 'Start application', purpose: 'Choose programme, intake, study mode', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 2 },
  { id: 'A06', role: 'applicant', title: 'Personal details', purpose: 'Identity, passport vs preferred name, nationality', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 2 },
  { id: 'A07', role: 'applicant', title: 'Academic history', purpose: 'Qualifications with certificates', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 2 },
  { id: 'A08', role: 'applicant', title: 'English proficiency', purpose: 'IELTS, MUET, equivalent', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 2 },
  { id: 'A09', role: 'applicant', title: 'Documents upload', purpose: 'Passport, transcripts, photo, health form', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 19 },
  { id: 'A10', role: 'applicant', title: 'Review and submit', purpose: 'Check all sections before submission', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 2 },
  { id: 'A11', role: 'applicant', title: 'Application status', purpose: 'Timeline: submitted, reviewed, offer, visa', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 2 },
  { id: 'A12', role: 'applicant', title: 'Offer and acceptance', purpose: 'Read offer, conditions, expiry, accept', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 2 },
  { id: 'A13', role: 'applicant', title: 'Deposit payment', purpose: 'Billplz hosted checkout handoff', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 16 },
  { id: 'A14', role: 'applicant', title: 'Visa tracker', purpose: 'EMGS stages and eVAL', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 3 },
  { id: 'A15', role: 'applicant', title: 'Messages', purpose: 'Thread with admissions', priority: 'Should', devices: 'Phone first, then desktop', moduleId: 20 },
  { id: 'A16', role: 'applicant', title: 'Notifications', purpose: 'Deadlines, document requests', priority: 'Should', devices: 'Phone first, then desktop', moduleId: 20 },
  { id: 'A17', role: 'applicant', title: 'Profile and settings', purpose: 'Contact details, language, PDPA consent', priority: 'Should', devices: 'Phone first, then desktop', moduleId: 21 },
  { id: 'A18', role: 'applicant', title: 'Help and FAQ', purpose: 'Answers before applying', priority: 'Could', devices: 'Phone first, then desktop', moduleId: 1 },
  // Agent (12)
  { id: 'G01', role: 'agent', title: 'Agent sign in', purpose: 'Separate agent account', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 4 },
  { id: 'G02', role: 'agent', title: 'Agent dashboard', purpose: 'Applicants by stage, actions due (no commissions)', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 4 },
  { id: 'G03', role: 'agent', title: 'My applicants', purpose: 'All applicants referred by this agent', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 4 },
  { id: 'G04', role: 'agent', title: 'New student application', purpose: 'Start an application on behalf', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 4 },
  { id: 'G05', role: 'agent', title: 'Applicant detail', purpose: 'Status, documents, offer, messages', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 4 },
  { id: 'G06', role: 'agent', title: 'Document upload', purpose: 'Checklist and missing items', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 19 },
  { id: 'G07', role: 'agent', title: 'Referral record', purpose: 'Immutable record of which students this agent referred', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 4 },
  { id: 'G08', role: 'agent', title: 'Messages', purpose: 'Thread with admissions', priority: 'Should', devices: 'Phone first, then desktop', moduleId: 20 },
  { id: 'G09', role: 'agent', title: 'Agent profile and agreement', purpose: 'Company, licence, status (no rate cards)', priority: 'Should', devices: 'Phone first, then desktop', moduleId: 4 },
  { id: 'G10', role: 'agent', title: 'Notifications', purpose: 'Status changes, document requests', priority: 'Should', devices: 'Phone first, then desktop', moduleId: 20 },
  { id: 'G11', role: 'agent', title: 'Become an agent', purpose: 'Public application to represent ALFA', priority: 'Should', devices: 'Phone first, then desktop', moduleId: 4 },
  { id: 'G12', role: 'agent', title: 'Help and guidelines', purpose: 'Process, documents, timelines', priority: 'Could', devices: 'Phone first, then desktop', moduleId: 4 },
  // Student (22)
  { id: 'S01', role: 'student', title: 'Student dashboard', purpose: 'Today, deadlines, balance, alerts', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 6 },
  { id: 'S02', role: 'student', title: 'My programme', purpose: 'Programme, modules, progress', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 5 },
  { id: 'S03', role: 'student', title: 'Timetable', purpose: 'Week and day view, room, lecturer', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 8 },
  { id: 'S04', role: 'student', title: 'Attendance', purpose: 'Per module, percentage, absences', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 9 },
  { id: 'S05', role: 'student', title: 'Assessments and deadlines', purpose: 'What is due and when', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 10 },
  { id: 'S06', role: 'student', title: 'Results', purpose: 'Released grades by semester, GPA', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 10 },
  { id: 'S07', role: 'student', title: 'Fees and invoices', purpose: 'Balance, due dates, invoice list', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 14 },
  { id: 'S08', role: 'student', title: 'Pay now', purpose: 'Billplz hosted checkout handoff', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 16 },
  { id: 'S09', role: 'student', title: 'Payment history', purpose: 'Receipts and statements', priority: 'Should', devices: 'Phone first, then desktop', moduleId: 14 },
  { id: 'S10', role: 'student', title: 'Registration', purpose: 'Module selection with prerequisites & clash check', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 7 },
  { id: 'S11', role: 'student', title: 'Module detail', purpose: 'Outline, lecturer, materials', priority: 'Should', devices: 'Phone first, then desktop', moduleId: 7 },
  { id: 'S12', role: 'student', title: 'Course materials', purpose: 'Links to LMS, Drive files, reading', priority: 'Could', devices: 'Phone first, then desktop', moduleId: 8 },
  { id: 'S13', role: 'student', title: 'Requests', purpose: 'Letters, transcript, deferment, APEL, appeal', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 11 },
  { id: 'S14', role: 'student', title: 'Request status', purpose: 'Track each request SLA', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 11 },
  { id: 'S15', role: 'student', title: 'Hostel', purpose: 'Allocation, room, fees', priority: 'Should', devices: 'Phone first, then desktop', moduleId: 18 },
  { id: 'S16', role: 'student', title: 'Library account', purpose: 'Loans, holds, fines', priority: 'Could', devices: 'Phone first, then desktop', moduleId: 6 },
  { id: 'S17', role: 'student', title: 'Messages', purpose: 'Registry, finance, lecturer', priority: 'Should', devices: 'Phone first, then desktop', moduleId: 20 },
  { id: 'S18', role: 'student', title: 'Notifications', purpose: 'Everything important', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 20 },
  { id: 'S19', role: 'student', title: 'Profile and documents', purpose: 'Personal data, passport, IC, PDPA log', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 6 },
  { id: 'S20', role: 'student', title: 'Visa and passport', purpose: 'Student pass validity, renewals', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 3 },
  { id: 'S21', role: 'student', title: 'Graduation status', purpose: 'Eligibility, ceremony, documents', priority: 'Could', devices: 'Phone first, then desktop', moduleId: 10 },
  { id: 'S22', role: 'student', title: 'Help', purpose: 'Who to ask', priority: 'Could', devices: 'Phone first, then desktop', moduleId: 11 },
  // Lecturer (12)
  { id: 'L01', role: 'lecturer', title: 'Lecturer dashboard', purpose: 'Today’s classes, marking due, alerts', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 8 },
  { id: 'L02', role: 'lecturer', title: 'My classes', purpose: 'Modules taught this semester', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 8 },
  { id: 'L03', role: 'lecturer', title: 'Class roster', purpose: 'Students, attendance, grades', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 9 },
  { id: 'L04', role: 'lecturer', title: 'Mark attendance', purpose: 'One tap per student, works offline', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 9 },
  { id: 'L05', role: 'lecturer', title: 'Grade entry', purpose: 'Marks per assessment', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 10 },
  { id: 'L06', role: 'lecturer', title: 'Moderation and submission', purpose: 'Send moderated results to registrar', priority: 'Must', devices: 'Phone first, then desktop', moduleId: 10 },
  { id: 'L07', role: 'lecturer', title: 'Assessment setup', purpose: 'Weights, deadlines, rubrics', priority: 'Should', devices: 'Phone first, then desktop', moduleId: 10 },
  { id: 'L08', role: 'lecturer', title: 'Student academic profile', purpose: 'History, attendance, results', priority: 'Should', devices: 'Phone first, then desktop', moduleId: 6 },
  { id: 'L09', role: 'lecturer', title: 'Supervision', purpose: 'Postgraduate milestones and meetings', priority: 'Should', devices: 'Phone first, then desktop', moduleId: 12 },
  { id: 'L10', role: 'lecturer', title: 'Messages', purpose: 'With students and registry', priority: 'Could', devices: 'Phone first, then desktop', moduleId: 20 },
  { id: 'L11', role: 'lecturer', title: 'Notifications', purpose: 'Deadlines and approvals', priority: 'Should', devices: 'Phone first, then desktop', moduleId: 20 },
  { id: 'L12', role: 'lecturer', title: 'My timetable', purpose: 'Teaching and consultation hours', priority: 'Could', devices: 'Phone first, then desktop', moduleId: 8 },
  // Admissions Officer (9)
  { id: 'O01', role: 'admissions', title: 'Admissions queue', purpose: 'Applications by stage and intake', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 2 },
  { id: 'O02', role: 'admissions', title: 'Application review', purpose: 'Documents, eligibility, notes', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 2 },
  { id: 'O03', role: 'admissions', title: 'Document verification', purpose: 'Mark verified, request missing', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 19 },
  { id: 'O04', role: 'admissions', title: 'Offer builder', purpose: 'Programme, intake, conditions, fees', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 2 },
  { id: 'O05', role: 'admissions', title: 'Intake dashboard', purpose: 'Targets, offers, deposits, visas', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 2 },
  { id: 'O06', role: 'admissions', title: 'Enquiries CRM', purpose: 'Leads, source, follow-up', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 1 },
  { id: 'O07', role: 'admissions', title: 'Agent management', purpose: 'Agents, referrals, documents (zero commissions)', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 4 },
  { id: 'O08', role: 'admissions', title: 'Notifications', purpose: 'New applications, expiring offers', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 20 },
  { id: 'O09', role: 'admissions', title: 'Admissions reports', purpose: 'Conversion by country and school', priority: 'Could', devices: 'Desktop first, mobile read', moduleId: 22 },
  // Registrar (12)
  { id: 'R01', role: 'registrar', title: 'Registrar dashboard', purpose: 'Registration, results, graduation, 200-row queue', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 6 },
  { id: 'R02', role: 'registrar', title: 'Student search', purpose: 'Find any student or record across 200+ rows', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 6 },
  { id: 'R03', role: 'registrar', title: 'Student record 360', purpose: 'Everything about one student + APEL + access log', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 6 },
  { id: 'R04', role: 'registrar', title: 'Registration administration', purpose: 'Approve, override, close windows, hostel link', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 7 },
  { id: 'R05', role: 'registrar', title: 'Results board', purpose: 'Moderate, approve, release results & APEL credits', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 10 },
  { id: 'R06', role: 'registrar', title: 'Graduation list', purpose: 'Eligibility and ceremony list', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 10 },
  { id: 'R07', role: 'registrar', title: 'Transcripts', purpose: 'Issue and track verified transcripts', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 11 },
  { id: 'R08', role: 'registrar', title: 'Academic calendar', purpose: 'Terms, weeks, deadlines', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 8 },
  { id: 'R09', role: 'registrar', title: 'Module catalogue', purpose: 'Modules, credits, prerequisites', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 5 },
  { id: 'R10', role: 'registrar', title: 'Programme versions', purpose: 'MQA references and intake regulations', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 5 },
  { id: 'R11', role: 'registrar', title: 'Notifications', purpose: 'Approvals waiting', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 20 },
  { id: 'R12', role: 'registrar', title: 'Registry reports', purpose: 'Statutory returns (MOHE/MQA)', priority: 'Could', devices: 'Desktop first, mobile read', moduleId: 22 },
  // Finance Officer (10)
  { id: 'F01', role: 'finance', title: 'Finance dashboard', purpose: 'Receivables, collections, refunds', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 14 },
  { id: 'F02', role: 'finance', title: 'Invoices', purpose: 'All RM & USD invoices with filters', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 14 },
  { id: 'F03', role: 'finance', title: 'Invoice detail', purpose: 'Lines, payments, adjustments', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 14 },
  { id: 'F04', role: 'finance', title: 'Payments and reconciliation', purpose: 'Match Billplz webhooks and bank transfers', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 16 },
  { id: 'F05', role: 'finance', title: 'Refunds', purpose: 'Request, approve, pay out', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 14 },
  { id: 'F06', role: 'finance', title: 'Scholarships and discounts', purpose: 'Awards applied to invoices', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 14 },
  { id: 'F07', role: 'finance', title: 'Loans and sponsors', purpose: 'PTPTN, sponsors, disbursement', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 15 },
  { id: 'F08', role: 'finance', title: 'GL export', purpose: 'Journal to accounting package', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 15 },
  { id: 'F09', role: 'finance', title: 'Finance reports', purpose: 'Ageing, collection, by school', priority: 'Could', devices: 'Desktop first, mobile read', moduleId: 22 },
  { id: 'F10', role: 'finance', title: 'Notifications', purpose: 'Failed Billplz payments, disputes', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 20 },
  // HR Officer (9)
  { id: 'H01', role: 'hr', title: 'HR dashboard', purpose: 'Headcount (390 academic / 92 prof), leave, contracts', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 17 },
  { id: 'H02', role: 'hr', title: 'Staff directory', purpose: 'Find staff and additive roles', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 17 },
  { id: 'H03', role: 'hr', title: 'Staff record', purpose: 'Contract summary, qualifications, workload', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 17 },
  { id: 'H04', role: 'hr', title: 'Leave requests', purpose: 'Apply and approve leave', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 17 },
  { id: 'H05', role: 'hr', title: 'Teaching workload', purpose: 'Hours per staff against norm', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 8 },
  { id: 'H06', role: 'hr', title: 'Recruitment', purpose: 'Vacancies and candidates', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 17 },
  { id: 'H07', role: 'hr', title: 'Payroll export', purpose: 'Monthly file for payroll', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 17 },
  { id: 'H08', role: 'hr', title: 'Contracts and documents', purpose: 'E-signature and expiry alerts', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 19 },
  { id: 'H09', role: 'hr', title: 'Notifications', purpose: 'Approvals, expiring contracts', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 20 },
  // Management (8)
  { id: 'M01', role: 'management', title: 'Executive dashboard', purpose: 'Admissions, finance, academic health (read-only)', priority: 'Must', devices: 'Both', moduleId: 22 },
  { id: 'M02', role: 'management', title: 'Admissions funnel', purpose: 'Enquiries to enrolment by intake & nationality', priority: 'Should', devices: 'Both', moduleId: 1 },
  { id: 'M03', role: 'management', title: 'Finance KPIs', purpose: 'Collection, arrears, cost', priority: 'Should', devices: 'Both', moduleId: 15 },
  { id: 'M04', role: 'management', title: 'Academic performance', purpose: 'Pass rates, results, attendance', priority: 'Should', devices: 'Both', moduleId: 10 },
  { id: 'M05', role: 'management', title: 'Enrolment mix', purpose: 'By school, level, nationality', priority: 'Should', devices: 'Both', moduleId: 22 },
  { id: 'M06', role: 'management', title: 'Reports library', purpose: 'Saved and scheduled reports', priority: 'Should', devices: 'Both', moduleId: 22 },
  { id: 'M07', role: 'management', title: 'Alerts and exceptions', purpose: 'What needs leadership attention', priority: 'Should', devices: 'Both', moduleId: 22 },
  { id: 'M08', role: 'management', title: 'Data export', purpose: 'CSV, PDF, board pack', priority: 'Could', devices: 'Both', moduleId: 22 },
  // Administrator (10)
  { id: 'D01', role: 'admin', title: 'System dashboard', purpose: 'Health, jobs, integrations', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 21 },
  { id: 'D02', role: 'admin', title: 'Users and roles', purpose: 'Create, disable, assign additive roles', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 21 },
  { id: 'D03', role: 'admin', title: 'Permissions matrix', purpose: 'Role by module access (union)', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 21 },
  { id: 'D04', role: 'admin', title: 'Integrations', purpose: 'EMGS, Billplz, LMS, accounting, payroll, Workspace', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 16 },
  { id: 'D05', role: 'admin', title: 'Audit log', purpose: 'Who did what, when, IP, before/after', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 21 },
  { id: 'D06', role: 'admin', title: 'Data protection', purpose: 'PDPA consent, retention, erasure requests', priority: 'Must', devices: 'Desktop first, mobile read', moduleId: 21 },
  { id: 'D07', role: 'admin', title: 'Notification templates', purpose: 'Email, SMS, WhatsApp copy', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 20 },
  { id: 'D08', role: 'admin', title: 'Reference data', purpose: 'Schools, programmes, intakes, rooms', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 5 },
  { id: 'D09', role: 'admin', title: 'System settings', purpose: 'Branding, languages, public policies', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 21 },
  { id: 'D10', role: 'admin', title: 'Backup and incidents', purpose: 'Restore tests, incident log', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 21 },
  // Auditor (4)
  { id: 'U01', role: 'auditor', title: 'Audit dashboard', purpose: 'Evidence coverage and open findings (read-only)', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 21 },
  { id: 'U02', role: 'auditor', title: 'Evidence search', purpose: 'Find records by student, user, date', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 21 },
  { id: 'U03', role: 'auditor', title: 'Compliance reports', purpose: 'PDPA, MQA, financial controls', priority: 'Should', devices: 'Desktop first, mobile read', moduleId: 21 },
  { id: 'U04', role: 'auditor', title: 'Access review', purpose: 'Who has access to what', priority: 'Could', devices: 'Desktop first, mobile read', moduleId: 21 },
  // Shared (8)
  { id: 'X01', role: 'shared', title: 'Sign in and MFA', purpose: 'One entry for every role with Google/MFA', priority: 'Must', devices: 'Both', moduleId: 21 },
  { id: 'X02', role: 'shared', title: 'Global search and command palette', purpose: 'Jump to any programme, screen, or record (⌘K)', priority: 'Must', devices: 'Both', moduleId: 5 },
  { id: 'X03', role: 'shared', title: 'Notification centre', purpose: 'All roles, grouped by priority', priority: 'Must', devices: 'Both', moduleId: 20 },
  { id: 'X04', role: 'shared', title: 'Profile and preferences', purpose: 'Name, language (EN/BM), PDPA consent, sessions', priority: 'Must', devices: 'Both', moduleId: 21 },
  { id: 'X05', role: 'shared', title: 'Empty states', purpose: 'Calm guidance and next action when empty', priority: 'Must', devices: 'Both', moduleId: 21 },
  { id: 'X06', role: 'shared', title: 'Error and offline states', purpose: 'Recover without losing work (offline sync queue)', priority: 'Must', devices: 'Both', moduleId: 9 },
  { id: 'X07', role: 'shared', title: 'Permission denied', purpose: 'Explain RBAC boundary and offer a valid path', priority: 'Must', devices: 'Both', moduleId: 21 },
  { id: 'X08', role: 'shared', title: 'Help centre', purpose: 'Answers per role + Workspace & AI tools', priority: 'Could', devices: 'Both', moduleId: 20 },
];

// Deterministic generator of 200 synthetic PDPA-compliant student records (Malaysian + 40+ international nationalities)
const FIRST_NAMES_MY = ['Nur Aisyah', 'Muhammad Amirul', 'Tan Wei Ling', 'Kavitha', 'Ahmad Danial', 'Lim Jia Hao', 'Siti Khadijah', 'Pravin', 'Wong Mei Yan', 'Haziq'];
const LAST_NAMES_MY = ['binti Razak', 'bin Ismail', 'Siew', 'Subramaniam', 'bin Hassan', 'Chong', 'binti Abdullah', 'Rajendran', 'Khor', 'bin Zulkifli'];
const INTL_POOL: Array<{ name: string; preferred: string; nationality: string; agent: string | null }> = [
  { name: 'Chinedu Emmanuel Okafor', preferred: 'Chinedu', nationality: 'Nigeria', agent: 'AGT-NG-014' },
  { name: 'Amina Bello Yusuf', preferred: 'Amina', nationality: 'Nigeria', agent: 'AGT-NG-014' },
  { name: 'Li Minghao', preferred: 'Minghao', nationality: 'China', agent: 'AGT-CN-008' },
  { name: 'Zhang Yue', preferred: 'Yue', nationality: 'China', agent: 'AGT-CN-008' },
  { name: 'Tanvir Ahmed Chowdhury', preferred: 'Tanvir', nationality: 'Bangladesh', agent: 'AGT-BD-021' },
  { name: 'Nusrat Jahan Rahman', preferred: 'Nusrat', nationality: 'Bangladesh', agent: 'AGT-BD-021' },
  { name: 'Budi Santoso', preferred: 'Budi', nationality: 'Indonesia', agent: 'AGT-ID-005' },
  { name: 'Siti Rahmawati', preferred: 'Rahma', nationality: 'Indonesia', agent: null },
  { name: 'Bilal Tariq Qureshi', preferred: 'Bilal', nationality: 'Pakistan', agent: 'AGT-PK-011' },
  { name: 'Tharushi Perera', preferred: 'Tharushi', nationality: 'Sri Lanka', agent: 'AGT-LK-003' },
  { name: 'Alisher Karimov', preferred: 'Alisher', nationality: 'Uzbekistan', agent: 'AGT-UZ-002' },
  { name: 'Madina Nurpeisova', preferred: 'Madina', nationality: 'Kazakhstan', agent: 'AGT-KZ-004' },
];
const DISTRICTS = ['USJ 1, Subang Jaya', 'USJ 9, Subang Jaya', 'Bandar Sunway, Petaling Jaya', 'Seksyen 7, Shah Alam', 'Puchong Jaya, Selangor', 'SS15, Subang Jaya'];
const SAMPLE_PROGS = [
  { school: 'Healthcare', prog: 'Diploma in Pharmacy', myr: 25800, usd: 4650 },
  { school: 'Visual Communication', prog: 'Diploma in Graphic Design', myr: 19800, usd: 3600 },
  { school: 'Hospitality & Tourism', prog: 'Diploma in Culinary Arts', myr: 23500, usd: 4250 },
  { school: 'Information Technology', prog: 'Bachelor of Software Engineering (Hons)', myr: 25600, usd: 4600 },
  { school: 'Built Environment', prog: 'Diploma in Interior Architecture', myr: 21500, usd: 3900 },
  { school: 'Business & Accounting', prog: 'Master of Business Administration (MBA)', myr: 27500, usd: 4950 },
  { school: 'Engineering', prog: 'Diploma in Mechanical Engineering', myr: 21800, usd: 3950 },
  { school: 'Education & Language', prog: 'Diploma in Early Childhood Education', myr: 18200, usd: 3200 },
];

export const REGISTRAR_200_STUDENTS: StudentRow[] = Array.from({ length: 200 }, (_, i) => {
  const num = i + 1;
  const isInternational = i % 2 === 1;
  const progSpec = SAMPLE_PROGS[i % SAMPLE_PROGS.length];
  const intake = ['January 2026', 'May 2026', 'September 2026'][i % 3];
  const attendancePct = 66 + ((i * 7) % 34); // ranges 66% to 99% to trigger alerts below 80%
  const status: StudentRow['status'] =
    attendancePct < 72 ? 'Probation' : i % 17 === 0 ? 'Graduating' : i % 23 === 0 ? 'Deferred' : 'Active';
  const gpa = (2.15 + ((i * 13) % 180) / 100).toFixed(2);
  const balanceAmount = i % 3 === 0 ? 0 : isInternational ? 1200 + (i % 4) * 450 : 3000 + (i % 4) * 1500;
  const currency: 'RM' | 'USD' = isInternational ? 'USD' : 'RM';

  if (isInternational) {
    const intl = INTL_POOL[i % INTL_POOL.length];
    return {
      studentNo: `AUC-2026-${String(400 + num).padStart(5, '0')}`,
      passportName: `${intl.name}${i > 23 ? ` (${Math.floor(i / 12)})` : ''}`,
      preferredName: intl.preferred,
      nationality: intl.nationality,
      isInternational: true,
      school: progSpec.school,
      programme: progSpec.prog,
      intake,
      status,
      attendancePct,
      gpa,
      balanceLabel: balanceAmount === 0 ? 'USD 0' : `USD ${balanceAmount.toLocaleString('en-US')}`,
      currency,
      balanceAmount,
      referringAgent: intl.agent,
      visaExpiry: `2027-${String((i % 12) + 1).padStart(2, '0')}-15`,
      phone: `+60 1${(i % 8) + 1}-${String(200 + (i % 700)).padStart(3, '0')} ${String(1000 + ((i * 37) % 8900))}`,
      address: `No. ${10 + (i % 88)}, Jalan Sintetik ${(i % 9) + 1}, ${DISTRICTS[i % DISTRICTS.length]}`,
    };
  }

  const first = FIRST_NAMES_MY[i % FIRST_NAMES_MY.length];
  const last = LAST_NAMES_MY[(i * 3) % LAST_NAMES_MY.length];
  return {
    studentNo: `AUC-2026-${String(400 + num).padStart(5, '0')}`,
    passportName: `${first} ${last}`,
    preferredName: first.split(' ')[0],
    nationality: 'Malaysia',
    isInternational: false,
    school: progSpec.school,
    programme: progSpec.prog,
    intake,
    status,
    attendancePct,
    gpa,
    balanceLabel: balanceAmount === 0 ? 'RM 0' : `RM ${balanceAmount.toLocaleString('en-MY')}`,
    currency,
    balanceAmount,
    referringAgent: null,
    visaExpiry: null,
    phone: `+60 1${(i % 8) + 2}-${String(300 + (i % 650)).padStart(3, '0')} ${String(2100 + ((i * 41) % 7800))}`,
    address: `No. ${14 + (i % 75)}, Jalan Contoh ${(i % 12) + 1}, ${DISTRICTS[i % DISTRICTS.length]}`,
  };
});

export interface SeedApplication {
  id: string;
  referenceNo: string;
  applicantName: string;
  preferredName: string;
  nationality: string;
  applicantType: 'Malaysian' | 'International';
  programmeSlug: string;
  programmeTitle: string;
  intake: 'January 2027' | 'May 2027' | 'September 2027';
  studyMode: 'On Campus' | 'Open & Distance Learning (ODL)' | 'Work-Based Learning';
  status: ApplicationStatus;
  offerExpiryIso: string;
  depositPaidViaBillplz: boolean;
  documentsComplete: boolean;
  emgsStage: 'Not Applicable' | 'Offer Letter' | 'EMGS Submitted' | 'VAL Approved' | 'eVAL Issued' | 'SEV & Arrival' | 'Student Pass';
  referringAgentCode: string | null; // Attribution only — ZERO commission
  submittedAt: string;
}

export const INITIAL_APPLICATIONS: SeedApplication[] = [
  {
    id: 'app-2026-0891',
    referenceNo: 'APP-2026-0891',
    applicantName: 'Chinedu Emmanuel Okafor',
    preferredName: 'Chinedu',
    nationality: 'Nigeria',
    applicantType: 'International',
    programmeSlug: 'bachelor-of-software-engineering-hons',
    programmeTitle: 'Bachelor of Software Engineering (Hons)',
    intake: 'September 2027',
    studyMode: 'On Campus',
    status: 'offer_issued',
    offerExpiryIso: '2027-07-30T23:59:59Z',
    depositPaidViaBillplz: false,
    documentsComplete: true,
    emgsStage: 'Offer Letter',
    referringAgentCode: 'AGT-NG-014',
    submittedAt: '2026-11-28',
  },
  {
    id: 'app-2026-0892',
    referenceNo: 'APP-2026-0892',
    applicantName: 'Nurul Izzah binti Halim',
    preferredName: 'Izzah',
    nationality: 'Malaysia',
    applicantType: 'Malaysian',
    programmeSlug: 'diploma-in-pharmacy',
    programmeTitle: 'Diploma in Pharmacy',
    intake: 'January 2027',
    studyMode: 'On Campus',
    status: 'under_review',
    offerExpiryIso: '2027-01-10T23:59:59Z',
    depositPaidViaBillplz: false,
    documentsComplete: true,
    emgsStage: 'Not Applicable',
    referringAgentCode: null,
    submittedAt: '2026-11-30',
  },
  {
    id: 'app-2026-0893',
    referenceNo: 'APP-2026-0893',
    applicantName: 'Tanvir Ahmed Chowdhury',
    preferredName: 'Tanvir',
    nationality: 'Bangladesh',
    applicantType: 'International',
    programmeSlug: 'master-of-business-administration',
    programmeTitle: 'Master of Business Administration (MBA)',
    intake: 'May 2027',
    studyMode: 'On Campus',
    status: 'visa_in_progress',
    offerExpiryIso: '2027-04-15T23:59:59Z',
    depositPaidViaBillplz: true,
    documentsComplete: true,
    emgsStage: 'eVAL Issued',
    referringAgentCode: 'AGT-BD-021',
    submittedAt: '2026-11-12',
  },
  {
    id: 'app-2026-0894',
    referenceNo: 'APP-2026-0894',
    applicantName: 'Alisher Karimov',
    preferredName: 'Alisher',
    nationality: 'Uzbekistan',
    applicantType: 'International',
    programmeSlug: 'diploma-in-culinary-arts',
    programmeTitle: 'Diploma in Culinary Arts',
    intake: 'May 2027',
    studyMode: 'On Campus',
    status: 'documents_requested',
    offerExpiryIso: '2027-04-20T23:59:59Z',
    depositPaidViaBillplz: false,
    documentsComplete: false,
    emgsStage: 'Offer Letter',
    referringAgentCode: 'AGT-UZ-002',
    submittedAt: '2026-12-01',
  },
];

export interface AssessmentBatch {
  id: string;
  moduleCode: string;
  moduleName: string;
  lecturer: string;
  studentCount: number;
  meanScore: number;
  stage: ResultStage;
}

export const INITIAL_RESULTS_BATCHES: AssessmentBatch[] = [
  { id: 'res-1', moduleCode: 'PHM204', moduleName: 'Pharmaceutics & Compounding II', lecturer: 'Dr. Anitha Devi', studentCount: 44, meanScore: 76, stage: 'moderated' },
  { id: 'res-2', moduleCode: 'VCD102', moduleName: 'Typography & Grid Systems', lecturer: 'Chong Wei Ming', studentCount: 38, meanScore: 79, stage: 'approved' },
  { id: 'res-3', moduleCode: 'SWE301', moduleName: 'Distributed Systems Architecture', lecturer: 'Assoc. Prof. Dr. Jason Lee', studentCount: 51, meanScore: 74, stage: 'entered' },
  { id: 'res-4', moduleCode: 'CUL210', moduleName: 'Live Restaurant Service Practicum', lecturer: 'Chef Azlan Shah Ibrahim', studentCount: 29, meanScore: 82, stage: 'released' },
];

export const MOBILE_RATIONALES: MobileRationale[] = [
  {
    template: 'Public Home (Part A)',
    removed: 'Secondary desktop metadata columns, multi-column school summary prose, and desktop archive links.',
    merged: 'Institutional proof figures merged into a compact 2x2 tabular strip directly under the hero.',
    promoted: 'Single primary headline, 4:5 campus hero crop, and one unmistakable "Explore 62 Programmes" / "Start Application" CTA.',
    why: 'School leavers browsing at night on a 360px phone need institutional proof and programme entry within two thumb scrolls.',
  },
  {
    template: 'Programmes Index (A4 / A03)',
    removed: 'Desktop side-rail filter panel, per-row thumbnails, and multi-column career previews.',
    merged: 'School, Level, and Study Mode selectors merged into a single expandable filter drawer with active count.',
    promoted: 'Single scannable programme rows showing title, level, RM/USD fee, and one-tap Shortlist toggle (≥44px target).',
    why: 'Comparing 62 programmes on 360px fails if desktop cards stack vertically into endless scrolling.',
  },
  {
    template: 'Programme Detail (A4)',
    removed: 'Sidebar anchor navigation and third inline photo (capped at 2 inline photos on mobile).',
    merged: 'Malaysian (RM) and International (USD) fees merged into a tabbed two-line ledger above the fold.',
    promoted: 'Fee, duration, MQA reference ("To be confirmed" if unconfirmed), entry routes, and sticky ≤15% height Apply bar.',
    why: 'Parents and international applicants verify cost, duration, and accreditation before reading syllabus prose.',
  },
  {
    template: 'Admissions & Journey F1 (A05–A14)',
    removed: 'Long multi-section prose layout and parallel sidebar summaries.',
    merged: 'Multi-page academic, English, and document instructions merged into a focused single-column numbered stepper.',
    promoted: 'Save-draft resilience, passport vs preferred name toggle, and single primary Next/Submit button per step.',
    why: 'A first-time applicant must finish Journey F1 on a phone in one sitting on an unstable connection.',
  },
  {
    template: 'Registrar Queue & Lecturer Attendance (R01 / L04)',
    removed: 'Dense secondary columns (address, intake metadata) on phones; desktop preserves full 200-row high-density table.',
    merged: 'Student identity, status, and attendance % merged into compact scannable mobile rows with instant detail sheet.',
    promoted: 'One-tap Present/Absent toggle per student in L04 with visible offline sync queue indicator.',
    why: 'Lecturers mark attendance one-handed in offline classrooms; registrars triage exceptions cleanly on mobile.',
  },
];
