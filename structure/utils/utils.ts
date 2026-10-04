import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { p2e } from "./parser";
import { defineEnumMeta, getComboLabel, toIdLabelArray } from "./enumMeta";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
const noOp = () => {};

function getNestedValue(obj: any, path: string): any {
  return path.split(".").reduce((current, key) => current?.[key], obj);
}

function toJalali(
  input: string | number,
  showTime?: boolean,
  seperate?: false,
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
) {
  const timestamp = typeof input === "number" ? input : Date.parse(input);

  if (isNaN(timestamp)) return String(input);

  const date = new Date(timestamp);

  if (!showTime) {
    return new Intl.DateTimeFormat("fa-IR").format(date);
  }

  const parts = new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);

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

  return `${stringTime} - ${stringDate}`;
}

type Validator<T, V = unknown> = (value: T, values: V) => string | undefined;

const multiplyValidator =
  <T, V>(validators: readonly Validator<T, V>[]) =>
  (value: T, values: V): string | undefined => {
    for (const validator of validators) {
      const error = validator(value, values);
      if (error !== undefined) return error;
    }
    return undefined;
  };

const GetFormatedToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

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

const persianMonths = [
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

function toPersianDateTitle(
  dateString: string,
  hasYear: boolean = true,
): string {
  if (!dateString) return "";

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const formatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone: "Asia/Tehran", // صریح مشخص کن، وگرنه وابسته به تایم‌زون محیط اجراست
  });

  const parts = formatter.formatToParts(date);
  const year = Number(parts.find((p) => p.type === "year")?.value);
  const month = Number(parts.find((p) => p.type === "month")?.value);
  const day = Number(parts.find((p) => p.type === "day")?.value);

  if (!year || !month || !day) {
    return "";
  }

  return `${day} ${persianMonths[month - 1]} ${hasYear ? year : ""}`;
}

const toPersianDateShort = (dateStr: string): string => {
  if (!dateStr) return "";

  const parts = dateStr.split(/[-/]/);

  if (parts.length === 2) {
    const year = parseInt(parts[0]);
    const month = parseInt(parts[1]);
    if (!isNaN(year) && !isNaN(month) && month >= 1 && month <= 12) {
      const date = new Date(`${parts[0]}-${String(month).padStart(2, "0")}-01`)
        .toLocaleDateString("fa-IR", { month: "numeric" })
        .split("/");
      const persianMonth = Number(p2e(date[0]));
      return persianMonths[persianMonth - 1];
    }
  }

  if (parts.length >= 3) {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;

    const persianDate = date.toLocaleDateString("fa-IR", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    });

    const pParts = persianDate.split("/");
    if (pParts.length !== 3) return dateStr;

    const [, pm, pd] = pParts.map((it) => Number(p2e(it)));
    return `${pd} ${persianMonths[pm - 1]}`;
  }

  return dateStr;
};

const toPersianDateFull = (dateStr: string): string => {
  if (!dateStr) return "";

  const parts = dateStr.split(/[-/]/);

  if (parts.length === 2) {
    const year = parseInt(parts[0]);
    const month = parseInt(parts[1]);
    if (!isNaN(year) && !isNaN(month) && month >= 1 && month <= 12) {
      const date = new Date(`${parts[0]}-${String(month).padStart(2, "0")}-01`)
        .toLocaleDateString("fa-IR", { year: "numeric", month: "numeric" })
        .split("/");

      const persianYear = date[0];
      const persianMonth = Number(p2e(date[1]));

      return `${persianMonths[persianMonth - 1]} ${persianYear}`;
    }
  }

  if (parts.length >= 3) {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;

    const persianDate = date.toLocaleDateString("fa-IR", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    });

    const pParts = persianDate.split("/");
    if (pParts.length !== 3) return dateStr;

    const [py, pm, pd] = pParts.map((it) => Number(p2e(it)));
    return `${pd} ${persianMonths[pm - 1]} ${py}`;
  }

  return dateStr;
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
