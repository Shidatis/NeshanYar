export const TABLE_THEME_IDS = [
  "custom",
  "soft",
  "minimal",
  "rounded",
  "light",
  "solid",
  "rows",
  "zebra",
] as const;

export type TableThemeId = (typeof TABLE_THEME_IDS)[number];

export const TABLE_THEME_CLASS_PREFIX = "rte-table-theme-";

export const TABLE_THEMES: {
  id: TableThemeId;
  label: string;
  description: string;
  /** Preset themes look best with a header row. */
  prefersHeader: boolean;
}[] = [
  {
    id: "custom",
    label: "دلخواه",
    description: "بدون تم؛ استایل را خودتان تنظیم کنید",
    prefersHeader: false,
  },
  {
    id: "soft",
    label: "مرز نرم",
    description: "هدر روشن و حاشیه بیرونی",
    prefersHeader: true,
  },
  {
    id: "minimal",
    label: "مینیمال",
    description: "فقط خط زیر عنوان",
    prefersHeader: true,
  },
  {
    id: "rounded",
    label: "گوشه‌گرد",
    description: "حاشیه گرد با هدر روشن",
    prefersHeader: true,
  },
  {
    id: "light",
    label: "هدر ملایم",
    description: "هدر خاکستری و خطوط افقی",
    prefersHeader: true,
  },
  {
    id: "solid",
    label: "هدر پررنگ",
    description: "هدر برند و متن سفید",
    prefersHeader: true,
  },
  {
    id: "rows",
    label: "سطر جدا",
    description: "هدر پررنگ با خط بین سطرها",
    prefersHeader: true,
  },
  {
    id: "zebra",
    label: "راه‌راه",
    description: "سطرهای یک‌درمیان رنگی",
    prefersHeader: true,
  },
];

export const isTableThemeId = (value: unknown): value is TableThemeId =>
  typeof value === "string" &&
  (TABLE_THEME_IDS as readonly string[]).includes(value);

export const themeClassName = (theme: TableThemeId): string | null =>
  theme === "custom" ? null : `${TABLE_THEME_CLASS_PREFIX}${theme}`;

export function listThemeClassNames(): string[] {
  return TABLE_THEME_IDS.filter((id) => id !== "custom").map(
    (id) => `${TABLE_THEME_CLASS_PREFIX}${id}`,
  );
}

export function readTableTheme(table: HTMLTableElement): TableThemeId {
  for (const id of TABLE_THEME_IDS) {
    if (id === "custom") continue;
    if (table.classList.contains(`${TABLE_THEME_CLASS_PREFIX}${id}`)) return id;
  }
  return "custom";
}

export function applyTableTheme(
  table: HTMLTableElement,
  theme: TableThemeId,
): void {
  listThemeClassNames().forEach((className) =>
    table.classList.remove(className),
  );
  const next = themeClassName(theme);
  if (next) table.classList.add(next);
}
