export type ApplicationStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'documents_requested'
  | 'offer_issued'
  | 'offer_accepted'
  | 'deposit_paid'
  | 'visa_in_progress'
  | 'enrolled'
  | 'withdrawn'
  | 'rejected';

export const APPLICATION_STATUS_ORDER: ApplicationStatus[] = [
  'draft',
  'submitted',
  'under_review',
  'documents_requested',
  'offer_issued',
  'offer_accepted',
  'deposit_paid',
  'visa_in_progress',
  'enrolled',
];

export const TERMINAL_APPLICATION_STATUSES: ApplicationStatus[] = [
  'enrolled',
  'withdrawn',
  'rejected',
];

const ALLOWED_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  draft: ['submitted', 'withdrawn'],
  submitted: ['under_review', 'withdrawn'],
  under_review: ['documents_requested', 'offer_issued', 'rejected', 'withdrawn'],
  documents_requested: ['under_review', 'withdrawn', 'rejected'],
  offer_issued: ['offer_accepted', 'withdrawn', 'rejected'],
  offer_accepted: ['deposit_paid', 'withdrawn'],
  deposit_paid: ['visa_in_progress', 'enrolled', 'withdrawn'],
  visa_in_progress: ['enrolled', 'rejected', 'withdrawn'],
  enrolled: [],
  withdrawn: [],
  rejected: [],
};

/**
 * Enforces Part B Section 7 rule: Application statuses move strictly forward
 * without skipping stages; terminal states cannot transition further.
 */
export function canTransitionApplicationStatus(
  from: ApplicationStatus,
  to: ApplicationStatus
): boolean {
  if (from === to) return false;
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

/**
 * Enforces Part B Section 7 rule: An expired offer cannot be accepted.
 */
export function canAcceptOffer(offerExpiryIso: string, nowIso: string): boolean {
  const expiry = new Date(offerExpiryIso).getTime();
  const now = new Date(nowIso).getTime();
  if (Number.isNaN(expiry) || Number.isNaN(now)) return false;
  return now <= expiry;
}

/**
 * Enforces Part B Section 7 rule: Visa cases cannot advance to eVAL without
 * a Billplz-confirmed deposit AND complete verified documents.
 */
export function canAdvanceToEval(params: {
  depositConfirmedByBillplz: boolean;
  allRequiredDocumentsVerified: boolean;
  applicantType: 'Malaysian' | 'International';
}): { allowed: boolean; reason: string } {
  if (params.applicantType !== 'International') {
    return { allowed: false, reason: 'EMGS eVAL applies to international applicants only.' };
  }
  if (!params.depositConfirmedByBillplz) {
    return { allowed: false, reason: 'Deposit must be confirmed by Billplz before eVAL submission.' };
  }
  if (!params.allRequiredDocumentsVerified) {
    return { allowed: false, reason: 'All required documents must be verified before eVAL submission.' };
  }
  return { allowed: true, reason: 'Eligible to advance to EMGS eVAL stage.' };
}

export interface ModuleCandidate {
  code: string;
  credits: number;
  prerequisites: string[];
  slotKey: string; // e.g., "MON-0900"
}

/**
 * Enforces Part B Section 7 rule: Registration only inside active window,
 * prerequisites met, no timetable clash, within credit limits (unless Registrar override).
 */
export function validateModuleRegistration(params: {
  windowOpen: boolean;
  completedModuleCodes: string[];
  currentModules: ModuleCandidate[];
  targetModule: ModuleCandidate;
  maxCredits: number;
  registrarOverrideReason?: string;
}): { allowed: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!params.windowOpen) {
    errors.push('Registration window is currently closed.');
  }

  const missingPrereqs = params.targetModule.prerequisites.filter(
    (p) => !params.completedModuleCodes.includes(p)
  );
  if (missingPrereqs.length > 0) {
    errors.push(`Missing prerequisites: ${missingPrereqs.join(', ')}`);
  }

  const clash = params.currentModules.find((m) => m.slotKey === params.targetModule.slotKey);
  if (clash) {
    errors.push(`Timetable clash with ${clash.code} (${clash.slotKey})`);
  }

  const totalCredits =
    params.currentModules.reduce((sum, m) => sum + m.credits, 0) + params.targetModule.credits;
  if (totalCredits > params.maxCredits) {
    errors.push(`Exceeds semester credit limit (${totalCredits}/${params.maxCredits} credits).`);
  }

  if (errors.length > 0 && params.registrarOverrideReason && params.registrarOverrideReason.trim().length >= 5) {
    return { allowed: true, errors: [] };
  }

  return { allowed: errors.length === 0, errors };
}

/**
 * Enforces Part B Section 7 rule: Attendance below programme threshold triggers alert
 * to student, lecturer, and registrar.
 */
export function evaluateAttendanceStanding(
  attendedSessions: number,
  totalSessions: number,
  thresholdPercent = 80
): { percentage: number; alertRequired: boolean; standing: 'Good Standing' | 'At Risk' | 'Barred Review' } {
  if (totalSessions <= 0) {
    return { percentage: 100, alertRequired: false, standing: 'Good Standing' };
  }
  const percentage = Math.round((attendedSessions / totalSessions) * 100);
  if (percentage < thresholdPercent - 10) {
    return { percentage, alertRequired: true, standing: 'Barred Review' };
  }
  if (percentage < thresholdPercent) {
    return { percentage, alertRequired: true, standing: 'At Risk' };
  }
  return { percentage, alertRequired: false, standing: 'Good Standing' };
}

export type ResultStage = 'entered' | 'moderated' | 'approved' | 'released';

/**
 * Enforces Part B Section 7 rule: Results move entered -> moderated -> approved -> released.
 * Students cannot view marks before release.
 */
export function canStudentViewResult(stage: ResultStage): boolean {
  return stage === 'released';
}

export function getNextResultStage(stage: ResultStage): ResultStage | null {
  const order: ResultStage[] = ['entered', 'moderated', 'approved', 'released'];
  const idx = order.indexOf(stage);
  if (idx === -1 || idx >= order.length - 1) return null;
  return order[idx + 1];
}

const PROHIBITED_FIELD_PATTERN =
  /(commission|ratecard|pricelist|cardnumber|cvv|cvc|creditcard|debitcard|expirydate)/i;

/**
 * Hard Rules 1 & 2 guard: Ensures no commission or payment card keys ever leak into records.
 */
export function containsProhibitedKeys(record: Record<string, unknown>): string[] {
  const violations: string[] = [];
  for (const key of Object.keys(record)) {
    if (PROHIBITED_FIELD_PATTERN.test(key)) {
      violations.push(key);
    }
  }
  return violations;
}
