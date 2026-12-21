import { formatDurationSeconds } from "@/modules/admin/media/aparat";
import { mediaAltText } from "@/modules/admin/media/media.format";
import { MEDIA_CATEGORY_OPTIONS } from "@/modules/admin/media/media.static";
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

export type HelpTutorialGroup = {
  id: string;
  label: string;
  items: HelpTutorial[];
};

export const groupTutorialsByCategory = (
  tutorials: HelpTutorial[],
): HelpTutorialGroup[] => {
  const remaining = new Map<string, HelpTutorial[]>();
  for (const tutorial of tutorials) {
    const list = remaining.get(tutorial.categoryId) ?? [];
    list.push(tutorial);
    remaining.set(tutorial.categoryId, list);
  }

  const groups: HelpTutorialGroup[] = [];
  for (const category of MEDIA_CATEGORY_OPTIONS) {
    const items = remaining.get(category.id);
    if (!items?.length) continue;
    groups.push({ id: category.id, label: category.label, items });
    remaining.delete(category.id);
  }

  for (const [id, items] of remaining) {
    if (!items.length) continue;
    groups.push({
      id,
      label: items[0]?.categoryLabel || id,
      items,
    });
  }

  return groups;
};
