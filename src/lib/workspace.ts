export interface WorkspaceDriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface WorkspaceEmailSummary {
  id: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
}

export interface WorkspaceCalendarEvent {
  id: string;
  summary: string;
  start: string;
  location?: string;
}

export interface WorkspaceTaskItem {
  id: string;
  title: string;
  status: 'needsAction' | 'completed';
  due?: string;
}

export interface WorkspaceContact {
  resourceName: string;
  name: string;
  email: string;
  organization: string;
}

export interface WorkspaceChatSpace {
  name: string;
  displayName: string;
  spaceType: string;
}

async function wsFetch<T>(url: string, token: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`Google Workspace API (${res.status}): ${errText.slice(0, 220)}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchDriveFiles(token: string): Promise<WorkspaceDriveFile[]> {
  const data = await wsFetch<{ files?: WorkspaceDriveFile[] }>(
    'https://www.googleapis.com/drive/v3/files?pageSize=12&fields=files(id,name,mimeType,modifiedTime,webViewLink)&orderBy=modifiedTime%20desc',
    token
  );
  return data.files ?? [];
}

export async function fetchGoogleDocPreview(token: string, documentId: string): Promise<{ title: string; excerpt: string }> {
  const doc = await wsFetch<{
    title?: string;
    body?: { content?: Array<{ paragraph?: { elements?: Array<{ textRun?: { content?: string } }> } }> };
  }>(`https://docs.googleapis.com/v1/documents/${encodeURIComponent(documentId)}`, token);

  const lines: string[] = [];
  for (const item of doc.body?.content ?? []) {
    for (const el of item.paragraph?.elements ?? []) {
      if (el.textRun?.content) lines.push(el.textRun.content);
    }
  }
  return {
    title: doc.title ?? 'Untitled Document',
    excerpt: lines.join('').trim().slice(0, 1200) || 'No plain-text paragraphs detected.',
  };
}

export async function fetchGmailMessages(token: string): Promise<WorkspaceEmailSummary[]> {
  const list = await wsFetch<{ messages?: Array<{ id: string }> }>(
    'https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=6',
    token
  );
  const ids = (list.messages ?? []).slice(0, 6);
  const results = await Promise.all(
    ids.map(async (m) => {
      const detail = await wsFetch<{
        id: string;
        snippet?: string;
        payload?: { headers?: Array<{ name: string; value: string }> };
      }>(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(m.id)}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`,
        token
      );
      const headers = detail.payload?.headers ?? [];
      const getH = (name: string) => headers.find((h) => h.name.toLowerCase() === name)?.value ?? '';
      return {
        id: detail.id,
        subject: getH('subject') || '(No subject)',
        from: getH('from') || 'Unknown sender',
        date: getH('date'),
        snippet: detail.snippet ?? '',
      };
    })
  );
  return results;
}

export async function sendGmailMessage(
  token: string,
  params: { to: string; subject: string; body: string }
): Promise<{ id: string }> {
  const rawMime = [
    `To: ${params.to}`,
    `Subject: ${params.subject}`,
    'Content-Type: text/plain; charset="UTF-8"',
    '',
    params.body,
  ].join('\r\n');
  const encoded = btoa(unescape(encodeURIComponent(rawMime)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  return wsFetch<{ id: string }>('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', token, {
    method: 'POST',
    body: JSON.stringify({ raw: encoded }),
  });
}

export async function fetchCalendarEvents(token: string): Promise<WorkspaceCalendarEvent[]> {
  const now = new Date().toISOString();
  const data = await wsFetch<{
    items?: Array<{ id: string; summary?: string; location?: string; start?: { dateTime?: string; date?: string } }>;
  }>(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(now)}&maxResults=8&singleEvents=true&orderBy=startTime`,
    token
  );
  return (data.items ?? []).map((ev) => ({
    id: ev.id,
    summary: ev.summary ?? 'Untitled event',
    start: ev.start?.dateTime ?? ev.start?.date ?? '',
    location: ev.location,
  }));
}

export async function createCalendarEvent(
  token: string,
  params: { summary: string; description: string; startIso: string; endIso: string }
): Promise<{ id: string }> {
  return wsFetch<{ id: string }>(
    'https://www.googleapis.com/calendar/v3/calendars/primary/events',
    token,
    {
      method: 'POST',
      body: JSON.stringify({
        summary: params.summary,
        description: params.description,
        start: { dateTime: params.startIso },
        end: { dateTime: params.endIso },
      }),
    }
  );
}

export async function fetchGoogleTasks(token: string): Promise<WorkspaceTaskItem[]> {
  const data = await wsFetch<{ items?: WorkspaceTaskItem[] }>(
    'https://tasks.googleapis.com/tasks/v1/lists/@default/tasks?maxResults=12',
    token
  );
  return data.items ?? [];
}

export async function createGoogleTask(token: string, title: string): Promise<WorkspaceTaskItem> {
  return wsFetch<WorkspaceTaskItem>(
    'https://tasks.googleapis.com/tasks/v1/lists/@default/tasks',
    token,
    {
      method: 'POST',
      body: JSON.stringify({ title }),
    }
  );
}

export async function fetchContacts(token: string): Promise<WorkspaceContact[]> {
  const data = await wsFetch<{
    connections?: Array<{
      resourceName: string;
      names?: Array<{ displayName?: string }>;
      emailAddresses?: Array<{ value?: string }>;
      organizations?: Array<{ name?: string }>;
    }>;
  }>(
    'https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses,organizations&pageSize=12',
    token
  );
  return (data.connections ?? []).map((c) => ({
    resourceName: c.resourceName,
    name: c.names?.[0]?.displayName ?? 'Unnamed contact',
    email: c.emailAddresses?.[0]?.value ?? 'No email',
    organization: c.organizations?.[0]?.name ?? 'External',
  }));
}

export async function fetchChatSpaces(token: string): Promise<WorkspaceChatSpace[]> {
  const data = await wsFetch<{ spaces?: WorkspaceChatSpace[] }>(
    'https://chat.googleapis.com/v1/spaces?pageSize=10',
    token
  );
  return (data.spaces ?? []).map((s) => ({
    name: s.name,
    displayName: s.displayName || s.name,
    spaceType: s.spaceType || 'SPACE',
  }));
}

export async function fetchGoogleFormSummary(token: string, formId: string) {
  const [form, responses] = await Promise.all([
    wsFetch<{ info?: { title?: string; description?: string }; items?: unknown[] }>(
      `https://forms.googleapis.com/v1/forms/${encodeURIComponent(formId)}`,
      token
    ),
    wsFetch<{ responses?: unknown[] }>(
      `https://forms.googleapis.com/v1/forms/${encodeURIComponent(formId)}/responses`,
      token
    ).catch(() => ({ responses: [] })),
  ]);
  return {
    title: form.info?.title ?? 'Untitled Form',
    description: form.info?.description ?? '',
    questionCount: form.items?.length ?? 0,
    responseCount: responses.responses?.length ?? 0,
  };
}
