// utils/messageDays.ts
import { toJalali } from "st/utils/utils";
import type { Message } from "../types/chat";

export function groupMessagesByDay(messages: Message[]) {
  const groups: { dayKey: string; date: string; messages: Message[] }[] = [];
  for (const m of messages) {
    // en-CA خروجی YYYY-MM-DD می‌دهد، با منطقه زمانی مرورگر
    const dayKey = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Tehran",
    }).format(new Date(m.createdAt)); // YYYY-MM-DD
    const last = groups[groups.length - 1];
    if (last?.dayKey === dayKey) last.messages.push(m);
    else groups.push({ dayKey, date: m.createdAt, messages: [m] });
  }
  return groups;
}

export function dayLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return "امروز";
  if (d.toDateString() === yesterday.toDateString()) return "دیروز";
  return toJalali(iso /* , گزینه‌های فقط تاریخ */);
}
