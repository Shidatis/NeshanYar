import { toJalali } from "st/utils/utils";

const SECOND_MS = 1_000;
const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;

export const formatRelativeTime = (iso: string) => {
  const elapsedMs = Math.max(0, Date.now() - new Date(iso).getTime());
  const seconds = Math.floor(elapsedMs / SECOND_MS);

  if (seconds < 60) {
    if (seconds < 1) return "همین الان";
    return `${String(seconds)} ثانیه پیش`;
  }

  const minutes = Math.floor(elapsedMs / MINUTE_MS);
  if (minutes < 60) return `${String(minutes)} دقیقه پیش`;

  const hours = Math.floor(elapsedMs / HOUR_MS);
  if (hours < 24) return `${String(hours)} ساعت پیش`;

  return toJalali(iso);
};
