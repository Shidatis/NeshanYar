"use client";

import { IconSortFromBottomToTop } from "icons";
import { Button } from "react-aria-components";
import { cn } from "st/utils/utils";

export type SortOption =
  | "newest"
  | "oldest"
  | "lastActivity"
  | "most_projects"
  | "highest_purchase"
  | "amount_asc"
  | "amount_desc"
  | "balance_asc"
  | "balance_desc";

export interface ISortToggleProps {
  sort?: SortOption;
  onChange?: (sort: SortOption) => void;
  className?: string;
  isDisabled?: boolean;
  SortItems?: SortOption[];
  SortLabels?: Record<SortOption, string>;
}

const SORT_ORDER: SortOption[] = [
  "newest",
  "oldest",
  "lastActivity",
  "most_projects",
];

const SORT_LABELS: Record<SortOption, string> = {
  newest: "جدیدترین",
  oldest: "قدیمی‌ترین",
  lastActivity: "اخیراً فعال",
  most_projects: "بیشترین پروژه",
  highest_purchase: "بیشترین مجموع خرید",
  amount_asc: "پیشترین قیمت",
  amount_desc: "کمترین قیمت",
  balance_asc: "پیشترین مجموع واریزی",
  balance_desc: "کمترین مجموع واریزی",
};

const SortToggle: React.FC<ISortToggleProps> = ({
  sort = "newest",
  onChange,
  className,
  isDisabled,
  SortItems = SORT_ORDER,
  SortLabels = SORT_LABELS,
}) => {
  const isDefault = sort === "newest";

  const handlePress = () => {
    if (!onChange) return;
    const currentIndex = SortItems.indexOf(sort);
    const nextIndex = (currentIndex + 1) % SortItems.length;
    onChange(SortItems[nextIndex]);
  };

  return (
    <Button
      isDisabled={isDisabled}
      onPress={handlePress}
      className={cn(
        "gap-8x p-8x rounded-8r flex h-11 w-full cursor-pointer items-center justify-center select-none",
        "body-base border bg-white transition-all duration-200 outline-none",
        "disabled:cursor-not-allowed disabled:opacity-50",
        !isDefault
          ? "border-border-brand text-font-brand shadow-focus"
          : "border-border-subtle text-font-neutral hover:text-font-default hover:border-black",
        className,
      )}
    >
      <span className="gap-2x flex items-center">
        {SortLabels[sort]}
        <IconSortFromBottomToTop
          width={24}
          height={24}
          viewBox="0 0 24 24"
          className={sort === "oldest" ? "rotate-180" : ""}
        />
      </span>
    </Button>
  );
};

export default SortToggle;
