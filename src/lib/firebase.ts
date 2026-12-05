import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  getDocFromServer,
  getDocs,
  collection,
  query,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/documents.readonly',
  'https://www.googleapis.com/auth/tasks',
  'https://www.googleapis.com/auth/chat.spaces.readonly',
  'https://www.googleapis.com/auth/chat.messages.readonly',
  'https://www.googleapis.com/auth/forms.body.readonly',
  'https://www.googleapis.com/auth/forms.responses.readonly',
  'https://www.googleapis.com/auth/contacts.readonly',
];

const FIRESTORE_DATABASE_ID =
  (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId ||
  'ai-studio-93ae67a0-67d2-4961-88fa-e939d883ea84';

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const db = getFirestore(app, FIRESTORE_DATABASE_ID);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
for (const scope of WORKSPACE_SCOPES) {
  googleProvider.addScope(scope);
}

// Strict in-memory token cache (NEVER localStorage/sessionStorage)
let isSigningIn = false;
let cachedWorkspaceToken: string | null = null;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connectivity probe
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firestore connection check: client is offline. Verify Firebase configuration.');
    }
    return false;
  }
}

export function initAuthListener(
  onUserChange: (user: User | null, workspaceToken: string | null) => void
) {
  return onAuthStateChanged(auth, (user) => {
    if (user) {
      onUserChange(user, cachedWorkspaceToken);
    } else if (!isSigningIn) {
      cachedWorkspaceToken = null;
      onUserChange(null, null);
    }
  });
}

export async function signInWithGoogleWorkspace(): Promise<{
  user: User;
  accessToken: string | null;
}> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    cachedWorkspaceToken = credential?.accessToken ?? null;
    return { user: result.user, accessToken: cachedWorkspaceToken };
  } finally {
    isSigningIn = false;
  }
}

export function getWorkspaceAccessToken(): string | null {
  return cachedWorkspaceToken;
}

export async function signOutAccount(): Promise<void> {
  await auth.signOut();
  cachedWorkspaceToken = null;
}

export async function persistShortlist(uid: string, programmeSlugs: string[]): Promise<void> {
  const cleanSlugs = programmeSlugs.slice(0, 10).map((s) => s.slice(0, 120));
  const path = `shortlists/${uid}`;
  try {
    await setDoc(doc(db, 'shortlists', uid), {
      ownerId: uid,
      programmeSlugs: cleanSlugs,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadShortlist(uid: string): Promise<string[]> {
  const path = `shortlists/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'shortlists', uid));
    if (!snap.exists()) return [];
    const data = snap.data();
    return Array.isArray(data.programmeSlugs) ? data.programmeSlugs : [];
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function persistUserPreferences(params: {
  uid: string;
  displayName: string;
  preferredName?: string;
  language: 'en' | 'ms';
  marketingConsent: boolean;
}): Promise<void> {
  const path = `users/${params.uid}/private/profile`;
  try {
    await setDoc(
      doc(db, 'users', params.uid, 'private', 'profile'),
      {
        uid: params.uid,
        displayName: params.displayName.slice(0, 120) || 'AUC User',
        ...(params.preferredName ? { preferredName: params.preferredName.slice(0, 120) } : {}),
        language: params.language,
        marketingConsent: params.marketingConsent,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function persistApplication(params: {
  id: string;
  ownerId: string;
  referenceNo: string;
  programmeSlug: string;
  programmeTitle: string;
  intake: 'January 2027' | 'May 2027' | 'September 2027';
  studyMode: 'On Campus' | 'Open & Distance Learning (ODL)' | 'Work-Based Learning';
  applicantType: 'Malaysian' | 'International';
  passportName: string;
  preferredName?: string;
  nationality: string;
  englishTest?: string;
  qualificationSummary?: string;
  referringAgentCode?: string;
  status: string;
  depositPaidViaBillplz: boolean;
  emgsStage?: string;
}): Promise<void> {
  const path = `applications/${params.id}`;
  try {
    await setDoc(doc(db, 'applications', params.id), {
      ownerId: params.ownerId,
      referenceNo: params.referenceNo.slice(0, 40),
      programmeSlug: params.programmeSlug.slice(0, 120),
      programmeTitle: params.programmeTitle.slice(0, 180),
      intake: params.intake,
      studyMode: params.studyMode,
      applicantType: params.applicantType,
      passportName: params.passportName.slice(0, 140),
      ...(params.preferredName ? { preferredName: params.preferredName.slice(0, 140) } : {}),
      nationality: params.nationality.slice(0, 80),
      ...(params.englishTest ? { englishTest: params.englishTest.slice(0, 80) } : {}),
      ...(params.qualificationSummary
        ? { qualificationSummary: params.qualificationSummary.slice(0, 400) }
        : {}),
      ...(params.referringAgentCode
        ? { referringAgentCode: params.referringAgentCode.slice(0, 40) }
        : {}),
      status: params.status,
      depositPaidViaBillplz: params.depositPaidViaBillplz,
      ...(params.emgsStage ? { emgsStage: params.emgsStage.slice(0, 60) } : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listUserApplications(uid: string) {
  const path = 'applications';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function persistAttendanceSession(params: {
  id: string;
  lecturerId: string;
  moduleCode: string;
  sessionDate: string;
  presentCount: number;
  totalCount: number;
  syncedFromOffline: boolean;
}): Promise<void> {
  const path = `attendanceSessions/${params.id}`;
  try {
    await setDoc(doc(db, 'attendanceSessions', params.id), {
      lecturerId: params.lecturerId,
      moduleCode: params.moduleCode.slice(0, 24),
      sessionDate: params.sessionDate.slice(0, 20),
      presentCount: Math.max(0, Math.min(params.presentCount, params.totalCount)),
      totalCount: Math.max(1, params.totalCount),
      syncedFromOffline: params.syncedFromOffline,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function persistEnquiry(params: {
  id: string;
  ownerId: string;
  kind: 'Prospective Student' | 'Parent' | 'Agent Application' | 'Media & Research';
  fullName: string;
  country: string;
  programmeInterest?: string;
  message: string;
}): Promise<void> {
  const path = `enquiries/${params.id}`;
  try {
    await setDoc(doc(db, 'enquiries', params.id), {
      ownerId: params.ownerId,
      kind: params.kind,
      fullName: params.fullName.slice(0, 120),
      country: params.country.slice(0, 80),
      ...(params.programmeInterest
        ? { programmeInterest: params.programmeInterest.slice(0, 160) }
        : {}),
      message: params.message.slice(0, 1000),
      pdpaConsent: true,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
