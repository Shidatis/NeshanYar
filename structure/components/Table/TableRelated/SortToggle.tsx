"use client";

import { IconSortFromBottomToTop } from "icons";
import { Button } from "react-aria-components";
import { cn } from "st/utils/utils";
import { tv } from "tailwind-variants";

export type SortOption =
  | "newest"
  | "oldest"
  | "lastActivity"
  | "most_projects"
  | "highest_purchase"
  | "amount_asc"
  | "amount_desc"
  | "balance_asc"
  | "balance_desc"
  | "name_asc"
  | "name_desc"
  | "active"
  | "deActive"
  | "title"
  | "size";

export type SortToggleSize = "sm" | "md" | "lg";
export type SortToggleIconPosition = "left" | "right" | "none";

export interface ISortToggleProps {
  sort?: SortOption;
  onChange?: (sort: SortOption) => void;
  className?: string;
  isDisabled?: boolean;
  /** Prefix shown before the sort label, e.g. "تاریخ ثبت‌نام" → "تاریخ ثبت‌نام: جدید به قدیم" */
  title?: string;
  size?: SortToggleSize;
  /** Figma: Icon Left | Icon Right | None Icon */
  iconPosition?: SortToggleIconPosition;
  /** Force active styles; defaults to true when sort is not the first SortItems entry */
  isActive?: boolean;
  SortItems?: SortOption[];
  SortLabels?: Partial<Record<SortOption, string>>;
}

const SORT_ORDER: SortOption[] = ["newest", "oldest"];

const SORT_LABELS: Record<SortOption, string> = {
  newest: "جدید به قدیم",
  oldest: "قدیم به جدید",
  lastActivity: "اخیراً فعال",
  most_projects: "بیشترین پروژه",
  highest_purchase: "بیشترین مجموع خرید",
  amount_asc: "پیشترین مبلغ",
  amount_desc: "کمترین مبلغ",
  balance_asc: "پیشترین مجموع واریزی",
  balance_desc: "کمترین مجموع واریزی",
  name_asc: "نام (الفبا)",
  name_desc: "نام (معکوس)",
  active: "فعال",
  deActive: "غیرفعال",
  title: "عنوان",
  size: "حجم",
};

const sortToggleStyles = tv({
  base: [
    "inline-flex items-center gap-8x p-8x rounded-8r border border-solid",
    "bg-surface-defaultWhite cursor-pointer select-none whitespace-nowrap outline-none",
    "transition-all duration-200 ease-in-out",
    "text-font-neutral border-border-subtle",
    "hover:border-font-default hover:text-font-default",
    "disabled:cursor-not-allowed disabled:opacity-20 disabled:hover:border-border-subtle disabled:hover:text-font-neutral",
  ],
  variants: {
    size: {
      sm: "body-xs",
      md: "body-base",
      lg: "body-md",
    },
    isActive: {
      true: [
        "border-transparent bg-surface-brandSubtle text-font-brand shadow-focus-primary",
        "hover:border-transparent hover:bg-surface-brandSubtle hover:text-font-brand",
      ],
      false: "",
    },
  },
  defaultVariants: {
    size: "md",
    isActive: false,
  },
});

const SortToggle: React.FC<ISortToggleProps> = ({
  sort = "newest",
  onChange,
  className,
  isDisabled,
  title,
  size = "md",
  iconPosition = "right",
  isActive: isActiveProp,
  SortItems = SORT_ORDER,
  SortLabels = SORT_LABELS,
}) => {
  const isActive =
    isActiveProp ?? (SortItems.length > 0 && sort !== SortItems[0]);

  const handlePress = () => {
    if (!onChange) return;
    const currentIndex = SortItems.indexOf(sort);
    const nextIndex = (currentIndex + 1) % SortItems.length;
    onChange(SortItems[nextIndex]);
  };

  const label = SortLabels[sort] ?? SORT_LABELS[sort];
  const displayLabel = title ? `${title}: ${label}` : label;

  const icon = (
    <IconSortFromBottomToTop
      width={24}
      height={24}
      viewBox="0 0 24 24"
      className={cn("shrink-0", sort === "oldest" && "rotate-180")}
    />
  );

  return (
    <Button
      isDisabled={isDisabled}
      onPress={handlePress}
      className={cn(sortToggleStyles({ size, isActive }), className)}
    >
      {iconPosition === "left" && icon}
      <span>{displayLabel}</span>
      {iconPosition === "right" && icon}
    </Button>
  );
};

export default SortToggle;
