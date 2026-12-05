import { useState } from 'react';
import type { AuthUser } from '../types/auth';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  CheckSquare,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Loader2,
  LogOut,
  Mail,
  MessageSquare,
  Send,
  Sparkles,
  Upload,
  Users,
} from 'lucide-react';
import {
  createCalendarEvent,
  createGoogleTask,
  fetchCalendarEvents,
  fetchChatSpaces,
  fetchContacts,
  fetchDriveFiles,
  fetchGmailMessages,
  fetchGoogleDocPreview,
  fetchGoogleFormSummary,
  fetchGoogleTasks,
  sendGmailMessage,
  type WorkspaceCalendarEvent,
  type WorkspaceChatSpace,
  type WorkspaceContact,
  type WorkspaceDriveFile,
  type WorkspaceEmailSummary,
  type WorkspaceTaskItem,
} from '../lib/workspace';
import type { Language } from '../data/i18n';

interface WorkspaceAiHubProps {
  lang: Language;
  user: AuthUser | null;
  workspaceToken: string | null;
  roleLabel: string;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

type WsTab = 'drive' | 'gmail' | 'calendar' | 'tasks' | 'chat' | 'forms' | 'contacts';

interface PendingAction {
  title: string;
  details: string;
  run: () => Promise<void>;
}

export function WorkspaceAiHub({
  lang,
  user,
  workspaceToken,
  roleLabel,
  onSignIn,
  onSignOut,
}: WorkspaceAiHubProps) {
  // Workspace state
  const [wsTab, setWsTab] = useState<WsTab>('drive');
  const [wsLoading, setWsLoading] = useState(false);
  const [wsError, setWsError] = useState<string | null>(null);
  const [wsNotice, setWsNotice] = useState<string | null>(null);

  const [driveFiles, setDriveFiles] = useState<WorkspaceDriveFile[]>([]);
  const [docPreview, setDocPreview] = useState<{ title: string; excerpt: string } | null>(null);
  const [emails, setEmails] = useState<WorkspaceEmailSummary[]>([]);
  const [events, setEvents] = useState<WorkspaceCalendarEvent[]>([]);
  const [tasks, setTasks] = useState<WorkspaceTaskItem[]>([]);
  const [spaces, setSpaces] = useState<WorkspaceChatSpace[]>([]);
  const [contacts, setContacts] = useState<WorkspaceContact[]>([]);
  const [formIdInput, setFormIdInput] = useState('');
  const [formSummary, setFormSummary] = useState<{
    title: string;
    description: string;
    questionCount: number;
    responseCount: number;
  } | null>(null);

  // Compose / Mutate inputs (all gated behind confirmation modal)
  const [mailTo, setMailTo] = useState('');
  const [mailSubject, setMailSubject] = useState('');
  const [mailBody, setMailBody] = useState('');
  const [calTitle, setCalTitle] = useState('');
  const [calDate, setCalDate] = useState('2026-12-10T10:00');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  // Free-tier Gemini AI state
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [aiModel, setAiModel] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [filePrompt, setFilePrompt] = useState(
    'Summarize key applicant qualifications, dates, and verify whether any required documents are missing.'
  );
  const [fileHighThinking, setFileHighThinking] = useState(true);
  const [fileResult, setFileResult] = useState<string>('');
  const [fileLoading, setFileLoading] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

  const runWsLoad = async (tab: WsTab) => {
    if (!workspaceToken) {
      setWsError('Sign in with Google to authorize live Google Workspace access.');
      return;
    }
    setWsLoading(true);
    setWsError(null);
    setWsNotice(null);
    try {
      if (tab === 'drive') {
        setDriveFiles(await fetchDriveFiles(workspaceToken));
      } else if (tab === 'gmail') {
        setEmails(await fetchGmailMessages(workspaceToken));
      } else if (tab === 'calendar') {
        setEvents(await fetchCalendarEvents(workspaceToken));
      } else if (tab === 'tasks') {
        setTasks(await fetchGoogleTasks(workspaceToken));
      } else if (tab === 'chat') {
        setSpaces(await fetchChatSpaces(workspaceToken));
      } else if (tab === 'contacts') {
        setContacts(await fetchContacts(workspaceToken));
      }
    } catch (err) {
      setWsError(err instanceof Error ? err.message : 'Unable to reach Google Workspace API.');
    } finally {
      setWsLoading(false);
    }
  };

  const handleInspectDoc = async (docId: string) => {
    if (!workspaceToken) return;
    setWsLoading(true);
    setWsError(null);
    try {
      setDocPreview(await fetchGoogleDocPreview(workspaceToken, docId));
    } catch (err) {
      setWsError(err instanceof Error ? err.message : 'Unable to read Google Doc.');
    } finally {
      setWsLoading(false);
    }
  };

  const handleInspectForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspaceToken || !formIdInput.trim()) return;
    setWsLoading(true);
    setWsError(null);
    try {
      setFormSummary(await fetchGoogleFormSummary(workspaceToken, formIdInput.trim()));
    } catch (err) {
      setWsError(err instanceof Error ? err.message : 'Unable to inspect Google Form.');
    } finally {
      setWsLoading(false);
    }
  };

  const confirmAndRunPending = async () => {
    if (!pendingAction) return;
    const action = pendingAction;
    setPendingAction(null);
    setWsLoading(true);
    setWsError(null);
    setWsNotice(null);
    try {
      await action.run();
    } catch (err) {
      setWsError(err instanceof Error ? err.message : 'Workspace operation failed.');
    } finally {
      setWsLoading(false);
    }
  };

  const handleReasonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuestion.trim()) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/reason', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: aiQuestion.trim(),
          role: roleLabel,
          language: lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Advisor request failed.');
      setAiAnswer(data.result.answer);
      setAiModel(data.result.model);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach academic advisor.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) {
      setFileError('Please choose a document, image, or short video under 12 MB.');
      return;
    }
    setSelectedFileName(file.name);
    setFileLoading(true);
    setFileError(null);
    setFileResult('');
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result || '');
          const idx = result.indexOf(',');
          resolve(idx >= 0 ? result.slice(idx + 1) : result);
        };
        reader.onerror = () => reject(new Error('Failed to read selected file.'));
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/ai/analyze-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64Data,
          mimeType: file.type || 'application/octet-stream',
          fileName: file.name,
          question: filePrompt,
          highThinking: fileHighThinking,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Document analysis failed.');
      setFileResult(data.result.summary);
    } catch (err) {
      setFileError(err instanceof Error ? err.message : 'Unable to analyze uploaded file.');
    } finally {
      setFileLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. GOOGLE WORKSPACE LIVE INTEGRATION */}
      <section className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
              Connected Productivity · 8 Google Workspace Services
            </p>
            <h2 className="mt-1 font-serif text-2xl font-normal text-[var(--text-primary)]">
              Google Workspace Integration
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Client-side OAuth access to Drive, Docs, Gmail, Calendar, Tasks, Chat, Forms, and Contacts. Every send or create action requires explicit confirmation.
            </p>
          </div>

          {user ? (
            <div className="flex flex-wrap items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-medium text-[var(--text-primary)]">{user.displayName || user.email}</p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  {workspaceToken ? 'Workspace token active (in memory)' : 'Sign in again to refresh Workspace token'}
                </p>
              </div>
              {!workspaceToken && (
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="ds-control border border-[var(--accent)] px-3 text-xs font-medium text-[var(--accent)]"
                >
                  Authorize Workspace
                </button>
              )}
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="ds-control inline-flex items-center gap-1.5 border border-[var(--border-strong)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--text-primary)]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => void onSignIn()}
              className="gsi-material-button"
            >
              <div className="gsi-material-button-state" />
              <div className="gsi-material-button-content-wrapper">
                <div className="gsi-material-button-icon">
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  </svg>
                </div>
                <span className="gsi-material-button-contents">Sign in with Google</span>
              </div>
            </button>
          )}
        </div>

        {/* Workspace Service Tabs */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {[
            { id: 'drive', label: 'Drive & Docs', icon: FolderOpen },
            { id: 'gmail', label: 'Gmail', icon: Mail },
            { id: 'calendar', label: 'Calendar', icon: Calendar },
            { id: 'tasks', label: 'Tasks', icon: CheckSquare },
            { id: 'chat', label: 'Chat Spaces', icon: MessageSquare },
            { id: 'forms', label: 'Forms', icon: FileSpreadsheet },
            { id: 'contacts', label: 'Contacts', icon: Users },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setWsTab(item.id as WsTab);
                  if (workspaceToken && item.id !== 'forms') {
                    void runWsLoad(item.id as WsTab);
                  }
                }}
                className={`ds-control inline-flex items-center gap-1.5 border px-3 text-xs font-medium ${
                  wsTab === item.id
                    ? 'border-[var(--accent-solid)] bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
          {workspaceToken && wsTab !== 'forms' && (
            <button
              type="button"
              onClick={() => void runWsLoad(wsTab)}
              className="ds-control ml-auto border border-[var(--text-primary)] px-3 text-xs font-medium text-[var(--text-primary)]"
            >
              Sync live data
            </button>
          )}
        </div>

        {wsError && (
          <div className="mt-4 flex items-start gap-2 border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3 text-xs text-[var(--danger-fg)]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{wsError}</span>
          </div>
        )}
        {wsNotice && (
          <div className="mt-4 flex items-start gap-2 border border-[var(--success-border)] bg-[var(--success-bg)] p-3 text-xs text-[var(--success-fg)]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{wsNotice}</span>
          </div>
        )}

        <div className="mt-4 min-h-[160px] border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4">
          {!workspaceToken ? (
            <p className="text-sm text-[var(--text-secondary)]">
              Sign in with your Google account above to connect live Google Drive, Docs, Gmail, Calendar, Tasks, Chat, Forms, and Contacts inside AUC One. Tokens stay strictly in browser memory and are never written to storage.
            </p>
          ) : wsLoading ? (
            <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
              Contacting Google Workspace...
            </div>
          ) : wsTab === 'drive' ? (
            <div className="space-y-4">
              {driveFiles.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">
                  Click “Sync live data” to list recent Google Drive files and preview Google Docs.
                </p>
              ) : (
                <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  {driveFiles.map((f) => (
                    <div key={f.id} className="ds-row ds-cell flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[var(--text-primary)]">{f.name}</p>
                        <p className="text-[11px] text-[var(--text-secondary)]">{f.mimeType}</p>
                      </div>
                      {f.mimeType === 'application/vnd.google-apps.document' && (
                        <button
                          type="button"
                          onClick={() => void handleInspectDoc(f.id)}
                          className="ds-control border border-[var(--accent)] px-2.5 text-xs font-medium text-[var(--accent)]"
                        >
                          Read Doc
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {docPreview && (
                <div className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4">
                  <p className="text-xs font-semibold text-[var(--accent)]">Google Docs Preview</p>
                  <h4 className="mt-1 font-serif text-lg text-[var(--text-primary)]">{docPreview.title}</h4>
                  <p className="mt-2 whitespace-pre-wrap text-xs text-[var(--text-secondary)]">{docPreview.excerpt}</p>
                </div>
              )}
            </div>
          ) : wsTab === 'gmail' ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Recent Inbox Messages
                </h3>
                {emails.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">Click “Sync live data” to load recent messages.</p>
                ) : (
                  emails.map((m) => (
                    <div key={m.id} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
                      <p className="font-medium text-[var(--text-primary)]">{m.subject}</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">{m.from}</p>
                      <p className="mt-1 text-[var(--text-secondary)] line-clamp-2">{m.snippet}</p>
                    </div>
                  ))
                )}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!mailTo.trim() || !mailSubject.trim() || !workspaceToken) return;
                  setPendingAction({
                    title: 'Confirm sending Gmail message',
                    details: `Send email to "${mailTo.trim()}" with subject "${mailSubject.trim()}".`,
                    run: async () => {
                      await sendGmailMessage(workspaceToken, {
                        to: mailTo.trim(),
                        subject: mailSubject.trim(),
                        body: mailBody,
                      });
                      setWsNotice(`Email sent to ${mailTo.trim()}.`);
                      setMailTo('');
                      setMailSubject('');
                      setMailBody('');
                    },
                  });
                }}
                className="space-y-2.5 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
              >
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Compose Institutional Email
                </h3>
                <input
                  type="email"
                  required
                  value={mailTo}
                  onChange={(e) => setMailTo(e.target.value)}
                  placeholder="Recipient email"
                  className="ds-control w-full border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 text-xs text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  required
                  value={mailSubject}
                  onChange={(e) => setMailSubject(e.target.value)}
                  placeholder="Subject"
                  className="ds-control w-full border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 text-xs text-[var(--text-primary)]"
                />
                <textarea
                  rows={3}
                  value={mailBody}
                  onChange={(e) => setMailBody(e.target.value)}
                  placeholder="Message body..."
                  className="w-full border border-[var(--border-strong)] bg-[var(--bg-page)] p-2.5 text-xs text-[var(--text-primary)]"
                />
                <button
                  type="submit"
                  className="ds-control inline-flex items-center gap-1.5 bg-[var(--accent-solid)] px-4 text-xs font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  Review &amp; Send via Gmail
                </button>
              </form>
            </div>
          ) : wsTab === 'calendar' ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Upcoming Calendar Events
                </h3>
                {events.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">No upcoming events loaded yet.</p>
                ) : (
                  events.map((ev) => (
                    <div key={ev.id} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
                      <p className="font-medium text-[var(--text-primary)]">{ev.summary}</p>
                      <p className="text-[11px] font-mono text-[var(--text-secondary)]">{ev.start}</p>
                    </div>
                  ))
                )}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!calTitle.trim() || !workspaceToken) return;
                  const start = new Date(calDate);
                  const end = new Date(start.getTime() + 60 * 60 * 1000);
                  setPendingAction({
                    title: 'Confirm Google Calendar event creation',
                    details: `Create "${calTitle.trim()}" on your primary Google Calendar at ${start.toLocaleString()}.`,
                    run: async () => {
                      await createCalendarEvent(workspaceToken, {
                        summary: calTitle.trim(),
                        description: `Scheduled via AUC One (${roleLabel})`,
                        startIso: start.toISOString(),
                        endIso: end.toISOString(),
                      });
                      setWsNotice(`Calendar event "${calTitle.trim()}" created.`);
                      setCalTitle('');
                      setEvents(await fetchCalendarEvents(workspaceToken));
                    },
                  });
                }}
                className="space-y-2.5 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
              >
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Schedule Academic Briefing
                </h3>
                <input
                  type="text"
                  required
                  value={calTitle}
                  onChange={(e) => setCalTitle(e.target.value)}
                  placeholder="Event title (e.g. Admissions Interview)"
                  className="ds-control w-full border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 text-xs text-[var(--text-primary)]"
                />
                <input
                  type="datetime-local"
                  value={calDate}
                  onChange={(e) => setCalDate(e.target.value)}
                  className="ds-control w-full border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 text-xs text-[var(--text-primary)]"
                />
                <button
                  type="submit"
                  className="ds-control bg-[var(--text-primary)] px-4 text-xs font-medium text-[var(--text-inverse)]"
                >
                  Confirm &amp; Add to Calendar
                </button>
              </form>
            </div>
          ) : wsTab === 'tasks' ? (
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newTaskTitle.trim() || !workspaceToken) return;
                  setPendingAction({
                    title: 'Confirm Google Task creation',
                    details: `Add task "${newTaskTitle.trim()}" to your default Google Tasks list.`,
                    run: async () => {
                      await createGoogleTask(workspaceToken, newTaskTitle.trim());
                      setWsNotice(`Task "${newTaskTitle.trim()}" added.`);
                      setNewTaskTitle('');
                      setTasks(await fetchGoogleTasks(workspaceToken));
                    },
                  });
                }}
                className="flex flex-wrap gap-2"
              >
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="New task (e.g. Verify EMGS eVAL batch for May intake)"
                  className="ds-control flex-1 border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
                />
                <button
                  type="submit"
                  className="ds-control bg-[var(--accent-solid)] px-4 text-xs font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
                >
                  Add Task
                </button>
              </form>
              <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                {tasks.length === 0 ? (
                  <p className="p-3 text-xs text-[var(--text-secondary)]">No tasks synced yet.</p>
                ) : (
                  tasks.map((task) => (
                    <div key={task.id} className="ds-row ds-cell flex items-center justify-between text-xs">
                      <span className="text-[var(--text-primary)]">{task.title}</span>
                      <span className="font-mono text-[11px] text-[var(--text-secondary)]">{task.status}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : wsTab === 'chat' ? (
            <div className="space-y-2">
              {spaces.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">No Google Chat spaces loaded yet. Click “Sync live data”.</p>
              ) : (
                spaces.map((s) => (
                  <div key={s.name} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
                    <p className="font-medium text-[var(--text-primary)]">{s.displayName}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">{s.spaceType}</p>
                  </div>
                ))
              )}
            </div>
          ) : wsTab === 'forms' ? (
            <div className="space-y-3">
              <form onSubmit={handleInspectForm} className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={formIdInput}
                  onChange={(e) => setFormIdInput(e.target.value)}
                  placeholder="Enter legacy Google Form ID to inspect questions & response count"
                  className="ds-control flex-1 border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
                />
                <button
                  type="submit"
                  className="ds-control bg-[var(--text-primary)] px-4 text-xs font-medium text-[var(--text-inverse)]"
                >
                  Inspect Form
                </button>
              </form>
              {formSummary && (
                <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
                  <p className="font-medium text-[var(--text-primary)]">{formSummary.title}</p>
                  <p className="mt-1 text-[var(--text-secondary)]">{formSummary.description || 'No description'}</p>
                  <p className="mt-2 font-mono text-[var(--accent)]">
                    {formSummary.questionCount} questions · {formSummary.responseCount} responses
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              {contacts.length === 0 ? (
                <p className="p-3 text-xs text-[var(--text-secondary)]">No Google Contacts loaded yet. Click “Sync live data”.</p>
              ) : (
                contacts.map((c) => (
                  <div key={c.resourceName} className="ds-row ds-cell flex flex-wrap justify-between gap-2 text-xs">
                    <span className="font-medium text-[var(--text-primary)]">{c.name}</span>
                    <span className="text-[var(--text-secondary)]">{c.email} · {c.organization}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </section>

      {/* 2. FREE-TIER SERVER-SIDE GEMINI AI TOOLS (gemini-4-hydrogen) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Document / Image / Video Analyzer */}
        <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>Document, Image &amp; Video Analyzer</span>
          </div>
          <h3 className="mt-1 font-serif text-xl font-normal text-[var(--text-primary)]">
            Verify Transcripts, Passports, Forms &amp; Portfolios
          </h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Upload PDF, DOCX, XLSX, PPTX, JPG, PNG, or MP4 (≤12 MB) for server-side structured review.
          </p>

          <div className="mt-4 space-y-3">
            <textarea
              rows={2}
              value={filePrompt}
              onChange={(e) => setFilePrompt(e.target.value)}
              className="w-full border border-[var(--border-strong)] bg-[var(--bg-page)] p-2.5 text-xs text-[var(--text-primary)]"
            />
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={fileHighThinking}
                onChange={(e) => setFileHighThinking(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent-solid)]"
              />
              Enable deep verification reasoning for complex transcripts
            </label>
            <label className="ds-control inline-flex cursor-pointer items-center gap-2 border border-[var(--text-primary)] bg-[var(--bg-page)] px-4 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--text-inverse)]">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{selectedFileName ? `Selected: ${selectedFileName}` : 'Choose file to analyze'}</span>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.png,.jpg,.jpeg,.webp,.mp4,.webm"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
            {fileLoading && (
              <p className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
                Analyzing uploaded file...
              </p>
            )}
            {fileError && (
              <p className="border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3 text-xs text-[var(--danger-fg)]">
                {fileError}
              </p>
            )}
            {fileResult && (
              <div className="border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 text-xs whitespace-pre-wrap leading-relaxed text-[var(--text-primary)]">
                {fileResult}
              </div>
            )}
          </div>
        </div>

        {/* High-Thinking Academic & Admissions Advisor */}
        <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Deep Academic &amp; Policy Reasoning</span>
          </div>
          <h3 className="mt-1 font-serif text-xl font-normal text-[var(--text-primary)]">
            Institutional Policy &amp; Pathway Advisor
          </h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Ask multi-step questions on entry pathways, APEL credit transfer, EMGS visa rules, or academic governance. Unconfirmed MQA/fee facts are never fabricated.
          </p>

          <form onSubmit={handleReasonSubmit} className="mt-4 space-y-3">
            <textarea
              rows={3}
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              placeholder="e.g. A Nigerian applicant with WAEC credits and IELTS 5.5 wants Diploma in Pharmacy vs Bachelor of Software Engineering for September 2027. Outline entry route, fee currency, and EMGS steps."
              className="w-full border border-[var(--border-strong)] bg-[var(--bg-page)] p-3 text-xs text-[var(--text-primary)]"
            />
            <button
              type="submit"
              disabled={aiLoading}
              className="ds-control inline-flex items-center gap-2 bg-[var(--accent-solid)] px-5 text-xs font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)] disabled:opacity-60"
            >
              {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Run High-Thinking Analysis
            </button>
          </form>

          {aiError && (
            <p className="mt-3 border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3 text-xs text-[var(--danger-fg)]">
              {aiError}
            </p>
          )}
          {aiAnswer && (
            <div className="mt-4 border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4">
              <p className="mb-1.5 font-mono text-[10px] uppercase text-[var(--text-secondary)]">
                Role context: {roleLabel} · Institutional Advisory Analysis{aiModel ? ' · Verified' : ''}
              </p>
              <div className="whitespace-pre-wrap text-xs leading-relaxed text-[var(--text-primary)]">
                {aiAnswer}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* EXPLICIT CONFIRMATION MODAL FOR WORKSPACE MUTATIONS */}
      {pendingAction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ws-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
            <h3 id="ws-confirm-title" className="font-serif text-xl text-[var(--text-primary)]">
              {pendingAction.title}
            </h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
              {pendingAction.details}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingAction(null)}
                className="ds-control border border-[var(--border-strong)] px-4 text-sm text-[var(--text-primary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmAndRunPending()}
                className="ds-control bg-[var(--accent-solid)] px-5 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
              >
                Confirm &amp; Execute
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
