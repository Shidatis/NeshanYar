import type { MediaItem } from "./media.types";

export const MEDIA_TYPE_OPTIONS = [
  { id: "all", label: "همه انواع" },
  { id: "video", label: "ویدیو" },
  { id: "image", label: "تصویر" },
  { id: "document", label: "سند" },
] as const;

export const MEDIA_CATEGORY_OPTIONS = [
  { id: "training", label: "آموزشی" },
  { id: "marketing", label: "بازاریابی" },
  { id: "product", label: "محصول" },
  { id: "guide", label: "راهنما" },
] as const;

export const MEDIA_PAGE_OPTIONS = [
  { id: "home", label: "خانه" },
  { id: "guide", label: "راهنما" },
  { id: "blog", label: "بلاگ" },
  { id: "features", label: "امکانات" },
  { id: "about", label: "درباره ما" },
] as const;

export const MEDIA_TYPE_LABEL: Record<MediaItem["type"], string> = {
  video: "ویدیو",
  image: "تصویر",
  document: "سند",
};

const labelOf = (
  options: readonly { id: string; label: string }[],
  id: string,
) => options.find((item) => item.id === id)?.label ?? id;

export const mediaCategoryLabel = (id: string) =>
  labelOf(MEDIA_CATEGORY_OPTIONS, id);

export const mediaPageLabel = (id: string) => labelOf(MEDIA_PAGE_OPTIONS, id);

export const INITIAL_MEDIA_ITEMS: MediaItem[] = [
  {
    id: "media-1",
    title: "آموزش ثبت مشتری",
    description: "ویدیوی کوتاه برای ثبت مشتری جدید در داشبورد.",
    type: "video",
    typeLabel: "ویدیو",
    category: "training",
    categoryLabel: "آموزشی",
    page: "guide",
    pageLabel: "راهنما",
    date: "1405/09/18",
    fileSize: "11.92 MB",
    fileName: "tutorial-customer.mp4",
    imageSrc: "/images/public/home/hero/dashboard.webp",
    link: "https://neshanyar.ir/media/tutorial-customer",
  },
  {
    id: "media-2",
    title: "بنر صفحه امکانات",
    description: "تصویر هیرو برای صفحه امکانات وب‌سایت.",
    type: "image",
    typeLabel: "تصویر",
    category: "marketing",
    categoryLabel: "بازاریابی",
    page: "features",
    pageLabel: "امکانات",
    date: "1405/09/12",
    fileSize: "1.24 MB",
    fileName: "features-hero.webp",
    imageSrc: "/images/public/features/hero.webp",
    link: "https://neshanyar.ir/media/features-hero",
  },
  {
    id: "media-3",
    title: "معرفی مسیر فروش",
    description: "کاور مسیر فروش از فرصت تا پیش‌فاکتور.",
    type: "image",
    typeLabel: "تصویر",
    category: "product",
    categoryLabel: "محصول",
    page: "home",
    pageLabel: "خانه",
    date: "1405/09/05",
    fileSize: "890 KB",
    fileName: "sales-opp.webp",
    imageSrc: "/images/public/home/sale-roadmap/sales-opp.webp",
    link: "https://neshanyar.ir/media/sales-opp",
  },
  {
    id: "media-4",
    title: "کاور بلاگ طراحی قطعه",
    description: "تصویر شاخص مقاله طراحی قطعه.",
    type: "image",
    typeLabel: "تصویر",
    category: "marketing",
    categoryLabel: "بازاریابی",
    page: "blog",
    pageLabel: "بلاگ",
    date: "1405/08/28",
    fileSize: "1.05 MB",
    fileName: "component-design.webp",
    imageSrc: "/images/public/home/blog/component-design.webp",
    link: "https://neshanyar.ir/media/component-design",
  },
  {
    id: "media-5",
    title: "ویدیو معرفی داشبورد",
    description: "نمای کلی داشبورد تابلویار برای کاربران جدید.",
    type: "video",
    typeLabel: "ویدیو",
    category: "guide",
    categoryLabel: "راهنما",
    page: "guide",
    pageLabel: "راهنما",
    date: "1405/08/20",
    fileSize: "18.40 MB",
    fileName: "dashboard-tour.mp4",
    imageSrc: "/images/public/features/feature-1.webp",
    link: "https://neshanyar.ir/media/dashboard-tour",
  },
  {
    id: "media-6",
    title: "تصویر درباره ما",
    description: "تصویر بخش داستان برند در صفحه درباره ما.",
    type: "image",
    typeLabel: "تصویر",
    category: "marketing",
    categoryLabel: "بازاریابی",
    page: "about",
    pageLabel: "درباره ما",
    date: "1405/08/10",
    fileSize: "2.10 MB",
    fileName: "about-story.webp",
    imageSrc: "/images/public/about/about-story.webp",
    link: "https://neshanyar.ir/media/about-story",
  },
];
