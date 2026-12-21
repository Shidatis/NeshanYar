import { useSyncExternalStore } from "react";

/** A wall-clock time in 24h form (local time). */
export type TimeParts = { hour: number; minute: number };

export const MINUTE_STEP = 5;

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const HHMM = /^([01]\d|2[0-3]):([0-5]\d)$/;
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

const pad = (n: number) => String(n).padStart(2, "0");

export const enToFaDigits = (value: string) =>
  value.replace(/\d/g, (d) => FA_DIGITS[Number(d)]);

/** Local calendar day as gregorian `YYYY-MM-DD`. */
export const toYmd = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Accepts `YYYY-MM-DD` or a full ISO datetime; returns the local day and, for datetimes, the local time. */
export const parseDateTime = (
  value?: string,
): { ymd: string; time?: TimeParts } | undefined => {
  if (!value) return undefined;
  if (DATE_ONLY.test(value)) return { ymd: value };
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return undefined;
  return {
    ymd: toYmd(d),
    time: { hour: d.getHours(), minute: d.getMinutes() },
  };
};

/** Local day + local time -> ISO string (UTC). */
export const buildIso = (ymd: string, { hour, minute }: TimeParts) => {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, m - 1, d, hour, minute).toISOString();
};

/** Now, rounded up to the next MINUTE_STEP minutes. */
export const roundedNow = () => {
  const d = new Date();
  d.setSeconds(0, 0);
  const extra = d.getMinutes() % MINUTE_STEP;
  if (extra) d.setMinutes(d.getMinutes() + MINUTE_STEP - extra);
  return d;
};

export const to12h = (hour: number) => hour % 12 || 12;

/** e.g. «۸:۳۰ ق.ظ» */
export const formatTimeFa = ({ hour, minute }: TimeParts) =>
  `${enToFaDigits(`${to12h(hour)}:${pad(minute)}`)} ${hour >= 12 ? "ب.ظ" : "ق.ظ"}`;

export const timeToKey = ({ hour, minute }: TimeParts) =>
  `${pad(hour)}:${pad(minute)}`;

export const keyToTime = (key: string): TimeParts | undefined => {
  const match = HHMM.exec(key);
  return match ? { hour: Number(match[1]), minute: Number(match[2]) } : undefined;
};

/* ----- Saved times («ذخیره زمان»): last few picked times in localStorage ----- */

export const SAVED_TIMES_KEY = "neshanyar:saved-times";
export const SAVED_TIMES_MAX = 5;

const EMPTY: string[] = [];
const listeners = new Set<() => void>();
let cache: string[] | null = null;

const readSavedTimes = (): string[] => {
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(SAVED_TIMES_KEY) ?? "[]",
    );
    if (!Array.isArray(parsed)) return EMPTY;
    return parsed
      .filter((t): t is string => typeof t === "string" && HHMM.test(t))
      .slice(0, SAVED_TIMES_MAX);
  } catch {
    return EMPTY;
  }
};

const writeSavedTimes = (list: string[]) => {
  cache = list;
  try {
    window.localStorage.setItem(SAVED_TIMES_KEY, JSON.stringify(list));
  } catch {
  }
  listeners.forEach((l) => l());
};

const getSavedTimes = () => {
  if (typeof window === "undefined") return EMPTY;
  if (cache === null) cache = readSavedTimes();
  return cache;
};

/** Most recent first, deduped, capped at SAVED_TIMES_MAX. */
export const addSavedTime = (key: string) => {
  if (!HHMM.test(key)) return;
  writeSavedTimes(
    [key, ...getSavedTimes().filter((t) => t !== key)].slice(0, SAVED_TIMES_MAX),
  );
};

export const removeSavedTime = (key: string) =>
  writeSavedTimes(getSavedTimes().filter((t) => t !== key));

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== SAVED_TIMES_KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
};

export const useSavedTimes = () =>
  useSyncExternalStore(subscribe, getSavedTimes, () => EMPTY);
