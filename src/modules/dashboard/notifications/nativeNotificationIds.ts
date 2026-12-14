import { NATIVE_NOTIF_SEEN_KEY } from "./nativeNotification.constants";

/** Capacitor Android local notification ids are 32-bit ints. */
export function toLocalNotificationId(notificationId: string): number {
  let hash = 0;
  for (let i = 0; i < notificationId.length; i++) {
    hash = (Math.imul(31, hash) + notificationId.charCodeAt(i)) | 0;
  }
  const id = Math.abs(hash);
  return id === 0 ? 1 : id;
}

export function normalizeNotificationId(id: unknown): string {
  return String(id);
}

export function readSeenIds(raw: string | null): Set<string> {
  if (!raw) return new Set();
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.map((id) => String(id)));
  } catch {
    return new Set();
  }
}

export function writeSeenIds(ids: Set<string>): void {
  const list = Array.from(ids);
  const trimmed = list.length > 200 ? list.slice(list.length - 200) : list;
  localStorage.setItem(NATIVE_NOTIF_SEEN_KEY, JSON.stringify(trimmed));
}
