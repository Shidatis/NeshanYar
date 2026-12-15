import { MEDIA_CATEGORY_OPTIONS } from "@/modules/admin/media/media.static";
import type { HelpCategoryId } from "./help.types";

export const HELP_TABS: { id: HelpCategoryId; label: string }[] = [
  { id: "all", label: "همه آموزش‌ها" },
  ...MEDIA_CATEGORY_OPTIONS,
];