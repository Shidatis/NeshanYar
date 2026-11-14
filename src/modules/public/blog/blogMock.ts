import { ARTICLES } from "@/modules/public/home/blog/BlogSection";

/**
 * MOCK DATA — no blog API yet.
 * Header data comes from the shared ARTICLES mock; every article reuses the same body.
 */

/** Same placeholder image the home blog section uses (no per-article images yet). */
export const BLOG_IMAGE = "/images/public/home/blog/component-design.webp";

export type BlogArticle = (typeof ARTICLES)[number] & { id: string };

export const BLOG_ARTICLES: BlogArticle[] = ARTICLES.map((article, index) => ({
  ...article,
  id: String(index + 1),
}));

export const getBlogArticle = (id: string) =>
  BLOG_ARTICLES.find((article) => article.id === id);

export type BlogContentBlock = {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  children?: BlogContentBlock[];
};

/** Mock body; headings carry ids so the TOC can link to them. */
export const BLOG_MOCK_CONTENT: BlogContentBlock[] = [
  {
    id: "intro",
    title: "مقدمه",
    paragraphs: [
      "در بسیاری از کارگاه‌های تابلوسازی، فروش با یک تماس یا پیام ساده شروع می‌شود، اما اگر مسیر پیگیری روشن نباشد، بخشی از فرصت‌ها در همان قدم‌های اول از دست می‌رود.",
    ],
    children: [
      {
        id: "why-follow-up",
        title: "چرا پیگیری منظم مهم است؟",
        paragraphs: [
          "پیگیری منظم کمک می‌کند هیچ درخواستی بی‌پاسخ نماند و همیشه بدانی هر مشتری در کدام مرحله از فروش است.",
        ],
      },
    ],
  },
  {
    id: "customer-info",
    title: "ثبت درخواست و اطلاعات مشتری",
    paragraphs: [
      "از اولین تماس، اطلاعات مشتری و درخواستش را در یک جا ثبت کن تا در مراحل بعدی نیازی به پرسیدن دوباره نباشد.",
    ],
    bullets: [
      "نام و شماره تماس مشتری",
      "نوع تابلو و جزئیات درخواست",
      "زمان پیگیری بعدی",
    ],
  },
  {
    id: "opportunities",
    title: "پیگیری فرصت‌های فروش",
    paragraphs: [
      "هر درخواست را به یک فرصت فروش تبدیل کن و مرحله آن را به‌روز نگه دار تا تصویر روشنی از فروش‌های در جریان داشته باشی.",
    ],
  },
  {
    id: "proforma-delivery",
    title: "پیش‌فاکتور و تحویل سفارش",
    paragraphs: [
      "پس از توافق، پیش‌فاکتور را ارسال کن و تا تحویل سفارش، وضعیت پروژه را در همان مسیر دنبال کن.",
    ],
  },
  {
    id: "summary",
    title: "جمع‌بندی",
    paragraphs: [
      "با یک مسیر ساده و ثابت برای ثبت، پیگیری و تحویل، فروش کارگاه منظم‌تر و قابل پیگیری‌تر می‌شود.",
    ],
  },
];