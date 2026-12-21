import { FAQ_CATEGORIES, FAQ_DISPLAY_LOCATIONS } from "@/constants/faq";

export const ADMIN_FAQ_CATEGORIES = FAQ_CATEGORIES.map(({ id, label }) => ({
  id,
  label,
}));

export const ADMIN_DISPLAY_LOCATIONS = [...FAQ_DISPLAY_LOCATIONS];

export type AdminFaq = {
  id: string;
  question: string;
  answer: string;
  category?: string | null;
  displayLocations?: (string | { id: string })[] | null;
  publishedAt?: string | null;
};

export const getFaqCategoryLabel = (category: AdminFaq["category"]) =>
  ADMIN_FAQ_CATEGORIES.find(({ id }) => id === category)?.label ??
  category ??
  "—";

export const getFaqLocationIds = (locations: AdminFaq["displayLocations"]) =>
  (locations ?? []).map((location) =>
    typeof location === "string" ? location : location.id,
  );

export const formatFaqLocations = (locations: AdminFaq["displayLocations"]) =>
  getFaqLocationIds(locations)
    .map(
      (id) =>
        ADMIN_DISPLAY_LOCATIONS.find((item) => item.id === id)?.label ?? id,
    )
    .join("، ") || "—";
