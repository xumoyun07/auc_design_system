/**
 * Lightweight user identity interface used across UI components so the
 * Firebase SDK (`firebase/auth`, `firebase/firestore`) is never imported
 * statically on public pages or before an explicit sign-in / persistence action.
 */
export interface AuthUser {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}
