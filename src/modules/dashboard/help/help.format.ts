import { formatDurationSeconds } from "@/modules/admin/media/aparat";
import { mediaAltText } from "@/modules/admin/media/media.format";
import type { HelpMediaListItem, HelpTutorial } from "./help.types";

export const toHelpTutorial = (item: HelpMediaListItem): HelpTutorial => ({
  id: item.id,
  title: item.title,
  categoryId: item.category,
  categoryLabel: item.categoryLabel,
  typeLabel: item.typeLabel,
  duration: formatDurationSeconds(item.durationSeconds),
  imageSrc: item.url,
  imageAlt: mediaAltText(item.altText, item.title),
  thumbnailUrl: item.thumbnailUrl,
});
