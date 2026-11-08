import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import gregorian from "react-date-object/calendars/gregorian";

/** A Jalali calendar day; month is 1-12. */
export type JalaliDate = { year: number; month: number; day: number };

export const JALALI_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

/** Saturday first, as the Persian week runs. */
export const WEEK_DAYS = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
];

const pad = (n: number) => String(n).padStart(2, "0");

/** Months 1-6 have 31 days, 7-11 have 30, Esfand has 29 or 30 (leap). */
export const jalaliMonthLength = (year: number, month: number) => {
  if (month <= 6) return 31;
  if (month <= 11) return 30;
  return new DateObject({ calendar: persian, year, month: 12, day: 1 }).isLeap
    ? 30
    : 29;
};

/** Gregorian `YYYY-MM-DD` -> Jalali day. */
export const ymdToJalali = (ymd: string): JalaliDate => {
  const d = new DateObject({
    date: ymd,
    format: "YYYY-MM-DD",
    calendar: gregorian,
  }).convert(persian);
  return { year: d.year, month: d.month.number, day: d.day };
};

/** Jalali day -> gregorian `YYYY-MM-DD`. */
export const jalaliToYmd = ({ year, month, day }: JalaliDate) => {
  const d = new DateObject({ calendar: persian, year, month, day }).convert(
    gregorian,
  );
  return `${d.year}-${pad(d.month.number)}-${pad(d.day)}`;
};

/** 0 = Saturday ... 6 = Friday. */
export const jalaliWeekDay = (date: JalaliDate) => {
  const [y, m, d] = jalaliToYmd(date).split("-").map(Number);
  return (new Date(y, m - 1, d).getDay() + 1) % 7;
};
