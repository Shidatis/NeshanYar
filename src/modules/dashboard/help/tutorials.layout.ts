/** Keen-slider perView / spacing — keep slider + skeleton in sync. */
export const TUTORIAL_SLIDE_SPACING_PX = 16;

export const TUTORIAL_SLIDE_PER_VIEW = {
  base: 1.35,
  sm: 2.4,
  lg: 3.6,
  xl: 5.2,
} as const;

/**
 * Approximate slide widths before keen-slider JS init (avoids full-width FOUC/CLS).
 * Values: (100% - (perView - 1) * 16px) / perView
 * Must stay as full static class strings for Tailwind.
 */
export const TUTORIAL_SLIDE_SIZE_CLASS =
  "!w-[calc((100%-5.6px)/1.35)] !min-w-[calc((100%-5.6px)/1.35)] sm:!w-[calc((100%-22.4px)/2.4)] sm:!min-w-[calc((100%-22.4px)/2.4)] lg:!w-[calc((100%-41.6px)/3.6)] lg:!min-w-[calc((100%-41.6px)/3.6)] xl:!w-[calc((100%-67.2px)/5.2)] xl:!min-w-[calc((100%-67.2px)/5.2)]";

/** Non-important sizes for Suspense skeleton cards (no keen override). */
export const TUTORIAL_SKELETON_SLIDE_CLASS =
  "w-[calc((100%-67.2px)/5.2)] min-w-[calc((100%-5.6px)/1.35)] sm:min-w-[calc((100%-22.4px)/2.4)] lg:min-w-[calc((100%-41.6px)/3.6)] xl:min-w-[calc((100%-67.2px)/5.2)]";

export const TUTORIAL_CARD_THUMB_ASPECT_CLASS = "aspect-[204/250]";
