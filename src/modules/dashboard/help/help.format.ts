import type { HelpMediaListItem, HelpTutorial } from "./help.types";

const mediaAltText = (
  altText: string | Record<string, unknown> | null | undefined,
  fallback: string,
) => {
  if (typeof altText === "string" && altText.trim()) return altText.trim();
  return fallback;
};

export const toHelpTutorial = (item: HelpMediaListItem): HelpTutorial => ({
  id: item.id,
  title: item.title,
  categoryId: item.category,
  categoryLabel: item.categoryLabel,
  typeLabel: item.typeLabel,
  duration: "",
  imageSrc: item.url,
  imageAlt: mediaAltText(item.altText, item.title),
});
