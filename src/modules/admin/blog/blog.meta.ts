import { ComboOption } from "st/components/Form/Combobox/Combobox";
import { toIdLabelArray } from "st/utils/enumMeta";

export type IBlogSummary = {
  total: number;
  published: number;
  draft: number;
  scheduled: number;
};
export type IBlogFaq = {
  question: string;
  answer: string;
};

export type IBlogStatus = "draft" | "published" | "scheduled";

export const BlogStatus: Record<IBlogStatus, string> = {
  draft: "پیش‌نویس",
  published: "منتشرشده",
  scheduled: "زمان‌بندی‌شده",
};

export const BlogStatusCombo = toIdLabelArray(BlogStatus);

export type IBlogDto = {
  title: string;
  slug?: string;
  shortDescription: string;
  content: string;
  featuredImageUrl?: string;
  videoUrl?: string;
  imageAlt?: string;
  seoTitle?: string;
  metaDescription?: string;
  status?: IBlogStatus;
  scheduledAt?: string;
  categoryId?: string;
  tags?: string[];
  customAuthorName?: string;
  isFeatured?: boolean;
  readingTimeMinutes?: number;
  faqs?: IBlogFaq[];
};

export type IBlogForm = {
  title?: string;
  shortDescription?: string;
  seoTitle?: string;
  metaDescription?: string;
  slug?: string;
  content?: string;
  tags?: string[];
  featuredImageUrl?: string;
  imageAlt?: string;
  status?: ComboOption;
  scheduledAt?: string;
  category?: ComboOption;
  isFeatured?: boolean;
  faqs?: IBlogFaq[];
};

export type IBlogDetailBase = {
  id: string;
  featuredImageUrl: string;
  title: string;
  shortDescription?: string;
  category: {
    id: string;
    title: string;
    slug: string;
  };
  author: {
    fullName: string;
    avatarUrl?: string;
  };
  slug: string;
  imageAlt: string;
  readingTimeMinutes: number;
  publishedAt: string;
  tags: string[];
  faqs?: IBlogFaq[];
};
