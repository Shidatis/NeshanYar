import type { MediaListItem, MediaListResponse } from "@/modules/admin/media/media.types";
import type { MediaCategoryId } from "@/modules/admin/media/media.static";

export type HelpCategoryId = "all" | MediaCategoryId;

export type HelpTutorial = {
  id: string;
  title: string;
  categoryId: string;
  categoryLabel: string;
  typeLabel: string;
  /** Formatted mm:ss from backend durationSeconds when present. */
  duration: string;
  /** Media page/file URL (Aparat watch URL or direct file). */
  imageSrc: string;
  imageAlt: string;
  thumbnailUrl?: string | null;
};

export type HelpVideoPlayerPayload = {
  tutorialId: string;
  playlist: HelpTutorial[];
};

/** Same shape as admin media list items. */
export type HelpMediaListItem = MediaListItem;

export type HelpMediaListResponse = MediaListResponse;
