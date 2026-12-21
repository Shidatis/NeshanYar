import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { p2e } from "./parser";
import { defineEnumMeta, getComboLabel, toIdLabelArray } from "./enumMeta";
import { persianMonths } from "st/constants/constants";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
const noOp = () => {};

function getNestedValue(obj: any, path: string): any {
  return path.split(".").reduce((current, key) => current?.[key], obj);
}

export const APP_TIME_ZONE = "Asia/Tehran";

const JALALI_CALENDAR = "persian";

const jalaliDateFormatter = new Intl.DateTimeFormat("fa-IR", {
  timeZone: APP_TIME_ZONE,
  calendar: JALALI_CALENDAR,
});

const jalaliDateTimeFormatter = new Intl.DateTimeFormat("fa-IR", {
  timeZone: APP_TIME_ZONE,
  calendar: JALALI_CALENDAR,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

const jalaliPartsFormatter = new Intl.DateTimeFormat(
  "fa-IR-u-ca-persian-nu-latn",
  {
    timeZone: APP_TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  },
);

const tehranHourFormatter = new Intl.DateTimeFormat("fa-IR-u-nu-latn", {
  timeZone: APP_TIME_ZONE,
  hour: "2-digit",
  hourCycle: "h23",
});

export function getHourInTehran(date: Date = new Date()): number {
  return Number(tehranHourFormatter.format(date));
}

export type JalaliParts = { year: number; month: number; day: number };

export function getJalaliParts(input: string | number): JalaliParts | null {
  const timestamp = typeof input === "number" ? input : Date.parse(input);
  if (!Number.isFinite(timestamp)) return null;

  const parts = jalaliPartsFormatter.formatToParts(new Date(timestamp));
  const pick = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value);
  const year = pick("year");
  const month = pick("month");
  const day = pick("day");

  return year && month && day ? { year, month, day } : null;
}

const gregorianDatePartsFormatter = new Intl.DateTimeFormat(
  "fa-IR-u-ca-gregory-nu-latn",
  {
    timeZone: APP_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  },
);

export function getTodayYmd(): string {
  const parts = gregorianDatePartsFormatter.formatToParts(new Date());
  const pick = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${pick("year")}-${pick("month")}-${pick("day")}`;
}

function toJalali(
  input: string | number,
  showTime?: boolean,
  seperate?: false,
  alphabetical?: boolean,
): string;
function toJalali(
  input: string | number,
  showTime: true,
  seperate: true,
): { date: string; time: string; year: string; month: string; day: string };
function toJalali(
  input: string | number,
  showTime: boolean = false,
  seperate = false,
  alphabetical = false,
) {
  const timestamp = typeof input === "number" ? input : Date.parse(input);

  if (isNaN(timestamp)) return String(input);

  const date = new Date(timestamp);

  if (!showTime) {
    return jalaliDateFormatter.format(date);
  }

  const parts = jalaliDateTimeFormatter.formatToParts(date);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value])) as Record<
    string,
    string
  >;

  const stringDate = `${map.year}/${map.month}/${map.day}`;
  const stringTime = `${map.hour}:${map.minute}`;

  if (seperate)
    return {
      date: stringDate,
      time: stringTime,
      year: map.year,
      month: map.month,
      day: map.day,
    };

  if (alphabetical) {
    return `${map.day} ${persianMonths[Number(p2e(map.month)) - 1]} ${map.year} - ${stringTime}`;
  }
  return `${stringTime} - ${stringDate}`;
}

type Validator<T, V = unknown> = ((value: T, values: V) => string | undefined) & {
  isRequiredValidator?: boolean;
};

const multiplyValidator = <T, V>(validators: readonly Validator<T, V>[]) => {
  const run = (value: T, values: V): string | undefined => {
    for (const validator of validators) {
      const error = validator(value, values);
      if (error !== undefined) return error;
    }
    return undefined;
  };

  if (validators.some((validator) => validator.isRequiredValidator)) {
    return Object.assign(run, { isRequiredValidator: true as const });
  }

  return run;
};

/** @deprecated از `getTodayYmd()` استفاده کنید؛ همان قرارداد ولی به وقت تهران. */
const GetFormatedToday = () => getTodayYmd();

type TruncatePosition = "end" | "start";

const truncateString = (
  str: string,
  maxLength: number = 20,
  position: TruncatePosition = "end",
): string => {
  if (
    typeof str !== "string" ||
    typeof maxLength !== "number" ||
    maxLength <= 0
  ) {
    console.warn(
      "Invalid input for truncateString. Returning original string.",
    );
    return str;
  }

  if (str.length <= maxLength) {
    return str;
  }

  const ellipsis = "...";
  const textLength = maxLength - ellipsis.length;

  if (textLength <= 0) {
    return ellipsis;
  }

  if (position === "start") {
    return str.slice(-textLength) + ellipsis;
  }

  return str.slice(0, textLength) + ellipsis;
};

/** «۱۴۰۳/۰۵» یا «1403-05»: سال/ماه جلالی که کاربر یا API می‌فرستد (نه میلادی). */
function parseJalaliYearMonth(value: string) {
  const parts = value.split(/[-/]/);
  if (parts.length !== 2) return null;

  const year = Number(p2e(parts[0].trim()));
  const month = Number(p2e(parts[1].trim()));

  if (!Number.isInteger(year) || !Number.isInteger(month)) return null;
  if (month < 1 || month > 12) return null;

  return { year, month };
}

function toPersianDateTitle(
  dateString: string,
  hasYear: boolean = true,
): string {
  if (!dateString) return "";

  const parts = getJalaliParts(dateString);
  if (!parts) return "";

  const monthName = persianMonths[parts.month - 1];
  if (!monthName) return "";

  return `${parts.day} ${monthName} ${hasYear ? parts.year : ""}`.trim();
}

const toPersianDateShort = (dateStr: string): string => {
  if (!dateStr) return "";

  const yearMonth = parseJalaliYearMonth(dateStr);
  if (yearMonth) return persianMonths[yearMonth.month - 1] ?? dateStr;

  const parts = getJalaliParts(dateStr);
  if (!parts) return dateStr;

  return `${parts.day} ${persianMonths[parts.month - 1]}`;
};

const toPersianDateFull = (dateStr: string): string => {
  if (!dateStr) return "";

  const yearMonth = parseJalaliYearMonth(dateStr);
  if (yearMonth) {
    return `${persianMonths[yearMonth.month - 1]} ${yearMonth.year}`;
  }

  const parts = getJalaliParts(dateStr);
  if (!parts) return dateStr;

  return `${parts.day} ${persianMonths[parts.month - 1]} ${parts.year}`;
};

function hexWithOpacity(hex: string, opacity: number) {
  const alpha = Math.round(opacity * 255)
    .toString(16)
    .padStart(2, "0");

  return `${hex}${alpha}`;
}

const handlePasteFromClipboard = async () => {
  try {
    const text = await navigator.clipboard.readText();
    return text;
  } catch (error) {
    console.error(error);
  }
};

function CreateDownloadLink(url: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = "";
  link.target = "new";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function parseJson<T>(value: string): T | null;
function parseJson<T>(value: string, fallback: T): T;
function parseJson<T>(value: string, fallback: T | null = null): T | null {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function parseJsonArrayToRecord<T extends Record<string, unknown>>(
  value: string,
  key: keyof T,
): Record<string, T> {
  const items = parseJson<unknown>(value);

  if (!Array.isArray(items)) return {};

  return items.reduce<Record<string, T>>((result, item) => {
    if (!item || typeof item !== "object") return result;

    const recordKey = (item as T)[key];
    if (typeof recordKey !== "string" && typeof recordKey !== "number") {
      return result;
    }

    result[String(recordKey)] = item as T;
    return result;
  }, {});
}

function formatPrice(value, unit = "tooman") {
  const num = Number(value);

  if (!Number.isFinite(num)) {
    throw new Error("Invalid number");
  }

  const toman = unit === "rial" ? num / 10 : num;

  const units = [
    { value: 1e12, label: "تریلیون" },
    { value: 1e9, label: "میلیارد" },
    { value: 1e6, label: "میلیون" },
    { value: 1e3, label: "هزار" },
  ];

  for (const { value: divisor, label } of units) {
    if (toman >= divisor) {
      const amount = toman / divisor;

      return `${amount % 1 === 0 ? amount : amount.toFixed(1)} ${label} تومان`;
    }
  }

  return `${toman.toLocaleString("fa-IR")} تومان`;
}

export {
  cn,
  noOp,
  getNestedValue,
  toJalali,
  multiplyValidator,
  GetFormatedToday,
  truncateString,
  toPersianDateTitle,
  toPersianDateShort,
  toPersianDateFull,
  hexWithOpacity,
  handlePasteFromClipboard,
  toIdLabelArray,
  CreateDownloadLink,
  parseJson,
  parseJsonArrayToRecord,
  getComboLabel,
  defineEnumMeta,
  formatPrice,
};
