const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'file:', 'ftp:']);

/**
 * Checks whether a tab URL is safe and meaningful to capture and restore across browsers.
 * Filters out internal browser pages (chrome://, about:, edge://, extension popups, etc.).
 */
export function isCapturableTabUrl(url: string | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return ALLOWED_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

/**
 * Normalizes user-entered URLs by prepending https:// when no protocol is provided.
 * Returns null if the resulting value is not a valid allowed URL.
 */
export function normalizeUserUrl(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  const candidate = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

/**
 * Keeps only safe favicon URLs (http, https, or data:image) so browsers do not emit CSP errors.
 */
export function safeFaviconUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  if (url.startsWith('data:image/')) return url;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

/**
 * Extracts a short human-readable host or fallback label from a URL.
 */
export function getDomainLabel(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'file:') return 'local file';
    return parsed.hostname.replace(/^www\./, '') || url;
  } catch {
    return url;
  }
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function formatDefaultGroupName(date: Date = new Date()): string {
  const formatted = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
  return `Session · ${formatted}`;
}

export function formatDateTimeLabel(
  timestamp: number,
  locale?: string,
): string {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export function formatAutoSavedGroupName(date: Date = new Date()): string {
  return `Auto-Saved · ${formatDateTimeLabel(date.getTime())}`;
}
