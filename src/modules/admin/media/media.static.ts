import type { MediaItem } from "./media.types";

export const MEDIA_TYPE_OPTIONS = [
  { id: "all", label: "همه انواع" },
  { id: "video", label: "ویدیو" },
  { id: "image", label: "تصویر" },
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
};

const labelOf = (
  options: readonly { id: string; label: string }[],
  id: string,
) => options.find((item) => item.id === id)?.label ?? id;

export const mediaCategoryLabel = (id: string) =>
  labelOf(MEDIA_CATEGORY_OPTIONS, id);

export const mediaPageLabel = (id: string) => labelOf(MEDIA_PAGE_OPTIONS, id);
