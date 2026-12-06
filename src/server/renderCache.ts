type CacheEntry = { html: string; status: number; at: number };

const TTL_MS = Number(process.env.AUC_RENDER_CACHE_MS ?? 300_000) || 300_000;
const MAX_ENTRIES = 250;

const store = new Map<string, CacheEntry>();

/** Theme/density/locale variants render different control state, so they get separate keys. */
export function renderCacheKey(url: string, lang: string, themeChoice?: string | null, density?: string | null): string {
  return [lang, themeChoice ?? 'system', density ?? 'comfortable', url].join('|');
}

export function getRenderCache(key: string): CacheEntry | null {
  const hit = store.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > TTL_MS) {
    store.delete(key);
    return null;
  }
  // refresh LRU order
  store.delete(key);
  store.set(key, hit);
  return hit;
}

export function setRenderCache(key: string, html: string, status: number): void {
  store.set(key, { html, status, at: Date.now() });
  while (store.size > MAX_ENTRIES) {
    const oldest = store.keys().next().value;
    if (oldest === undefined) break;
    store.delete(oldest);
  }
}

export function clearRenderCache(): void {
  store.clear();
}

export function renderCacheSize(): number {
  return store.size;
}
