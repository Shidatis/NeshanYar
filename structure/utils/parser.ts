import { persianMonths } from "st/constants/constants";
import { toJalali } from "./utils";
import { IRAN_BANK_CODES, SHEBA_REGEX } from "st/constants/bankDetails";

export interface Heading {
  text: string;
  id: string;
  level: number;
}

function formatNumber(num: number | string, locale: "fa" | "en" = "fa") {
  const n = Number(num);
  if (isNaN(n)) return String(num);
  return n.toLocaleString(locale);
}
const p2e = (s: string) =>
  s
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d).toString())
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d).toString());

// const e2p = (s: string) => s.replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

const normalizeDigits = (s: string) => p2e(s).replace(/\D/g, "");
function onlyDigits(s: string) {
  return s.replace(/\D/g, "");
}

function normalizeSheba(sheba) {
  if (typeof sheba !== "string") return "";

  return sheba.replace(/\s/g, "").toUpperCase().trim();
}

function isValidShebaFormat(sheba) {
  return SHEBA_REGEX.test(normalizeSheba(sheba));
}

function getBankCodeFromSheba(sheba) {
  const normalized = normalizeSheba(sheba);

  if (!SHEBA_REGEX.test(normalized)) return null;

  return normalized.slice(4, 7);
}

function getBankFromSheba(sheba) {
  const normalized = normalizeSheba(sheba);

  const valid = SHEBA_REGEX.test(normalized);

  const bankCode = valid ? normalized.slice(4, 7) : null;
  const bankName =
    bankCode && IRAN_BANK_CODES[bankCode] ? IRAN_BANK_CODES[bankCode] : null;

  return {
    valid,

    bankCode,

    bankName,
  };
}

const lastUpdate = (date: Date) => {
  const now = new Date();
  if (now.getDate() === date.getDate()) {
    return `امروز  ${date.getMinutes() < 10 ? "0" : ""}${date.getMinutes()} :${date.getHours()} ${date.getHours() <12 ? "صبح" : date.getHours() > 12 && date.getHours() < 18 ? "بعد از ظهر" : "شب"}`;
  } else {
    const splittedDate = toJalali(date.toDateString()).split("/");
    const day = splittedDate[2];
    const month = splittedDate[1];
    return p2e(
      `${day} ${persianMonths[p2e(month)]}   ${date.getMinutes() < 10 ? "0" : ""}${date.getMinutes()} :${date.getHours()} ${date.getHours() < 12 ? "صبح" : date.getHours() > 12 && date.getHours() < 18 ? "بعد از ظهر" : "شب"}`,
    );
  }
};

function formatDecimal(value: number, decimals: number = 2): number {
  if (Number.isNaN(value) || typeof value !== "number") {
    return;
  }
  const d = Math.max(0, Math.floor(decimals));
  return Number(value.toFixed(d));
}
const timeDifference = (dateString: string) => {
  const now = new Date();
  const date = new Date(dateString);

  const timeDiff = now.getTime() - date.getTime();
  switch (true) {
    case timeDiff < 60 * 1000:
      return `${Math.floor(timeDiff / 1000)}  ثانیه قبل`;
    case timeDiff < 60 * 60 * 1000:
      return `${Math.floor(timeDiff / (60 * 1000))} دقیقه قبل`;
    case timeDiff < 24 * 60 * 60 * 1000:
      return `${Math.floor(timeDiff / (60 * 60 * 1000))} ساعت قبل`;
    case timeDiff < 7 * 24 * 60 * 60 * 1000:
      return `${Math.floor(timeDiff / (24 * 60 * 60 * 1000))} روز قبل`;
    case timeDiff < 5 * 7 * 24 * 60 * 60 * 1000:
      return `${Math.floor(timeDiff / (7 * 24 * 60 * 60 * 1000))} هفته قبل`;
    case timeDiff > 5 * 7 * 24 * 60 * 1000:
      return `${toJalali(date.toDateString())}`;
  }
};

function splitFullName(fullName) {
  if (!fullName) return { fname: "", lname: "" };
  
  const parts = fullName.trim().split(/\s+/); // حذف فاصله‌های تکراری
  const fname = parts[0] || "";
  const lname = parts.slice(1).join(" ") || ""; // بقیه بخش‌ها به عنوان lname
  
  return { fname, lname };
}


function normalizeLinkSlug(value?: string): string {
  const input = String(value ?? "")
    .trim()
    .toLowerCase();
  if (!input) return "";

  return p2e(input)
    .replace(/[_\s]+/g, "-")
    .replace(/[^a-z0-9-/]+/g, "")
    .replace(/\/+/g, "/")
    .replace(/-+/g, "-")
    .replace(/(^[-/]+|[-/]+$)/g, "");
}

function buildPublicUrl(
  section: string,
  slug?: string,
  options?: { origin?: string },
) {
  const origin =
    options?.origin ??
    (typeof window !== "undefined"
      ? window.location.origin
      : "https://shidatis.com");

  const normalizedSlug = normalizeLinkSlug(slug);
  return normalizedSlug
    ? `${origin}/${section}/${normalizedSlug}`
    : `${origin}/${section}/`;
}

function createIdGenerator() {
  const usedIds = new Map<string, number>();

  return (base: string): string => {
    const normalized = base || "heading";
    const count = usedIds.get(normalized) ?? 0;
    usedIds.set(normalized, count + 1);
    return count === 0 ? normalized : `${normalized}-${count}`;
  };
}
function cleanTextForId(text: string): string {
  const cleaned = text
    .trim()
    .replace(/\u00A0/g, " ")           // NBSP واقعی -> space
    .replace(/\u200c/g, "-")           // نیم‌فاصله -> dash
    .replace(/\s+/g, "-")              // whitespace -> dash
    .replace(/[؟!،؛«»٪…@#$%^&*()+=[\]{}:'",.<>/?\\|`~]+/g, "") // علائم نگارشی فارسی/انگلیسی
    .replace(/-+/g, "-")               // dashهای تکراری -> یکی
    .replace(/^-+|-+$/g, "")           // dash اضافه از ابتدا/انتها
    .toLowerCase();

  return cleaned || "heading";
}
function addIdsToHeadings(html: string): string {
  if (!html) return "";

  const getUniqueId = createIdGenerator();

  return html.replace(
    /<(h[1-6])([^>]*)>([\s\S]*?)<\/\1>/gi,
    (match, tag, attrs, content) => {
      // اگه از قبل id داره، دست نمی‌زنیم بهش ولی همون id رو
      // توی شمارنده ثبت می‌کنیم که تصادفاً تکراری نشه
      const existingIdMatch = attrs.match(/\bid=["']([^"']+)["']/i);
      if (existingIdMatch) {
        getUniqueId(existingIdMatch[1]); // فقط برای رزرو کردنش توی شمارنده
        return match;
      }

      const plainText = content.replace(/<[^>]*>/g, "");
      const baseId = cleanTextForId(plainText);
      const id = getUniqueId(baseId);

      return `<${tag}${attrs} id="${id}">${content}</${tag}>`;
    }
  );
}

function extractHeadings(htmlWithIds: string): Heading[] {
  if (typeof window === "undefined") return [];
  if (!htmlWithIds) return [];

  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlWithIds, "text/html");

  const headings: Heading[] = [];
  const elements = doc.querySelectorAll("h1, h2, h3, h4, h5, h6");

  elements.forEach((el) => {
    const text = el.textContent?.trim().replace(/\s+/g, " ") || "";
    const id = el.id; // اگه addIdsToHeadings درست اجرا شده باشه، همیشه هست

    if (!id) {
      // یعنی جایی توی فلو، addIdsToHeadings صدا زده نشده
      console.warn("Heading without id found:", text);
    }

    headings.push({
      id: id || "",
      text,
      level: parseInt(el.tagName[1], 10),
    });
  });

  return headings;
}

export {
  formatNumber,
  p2e,
  // e2p,
  onlyDigits,
  normalizeDigits,
  getBankCodeFromSheba,
  getBankFromSheba,
  normalizeSheba,
  isValidShebaFormat,
  lastUpdate,
  formatDecimal,
  timeDifference,
  splitFullName,
  normalizeLinkSlug,
  buildPublicUrl,
  createIdGenerator,
  cleanTextForId,
  addIdsToHeadings,
  extractHeadings,
};
