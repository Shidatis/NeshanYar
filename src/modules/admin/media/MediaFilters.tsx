"use client";

import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { SearchBar, SortToggle } from "st/components/Table";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";
import {
  MEDIA_CATEGORY_OPTIONS,
  MEDIA_PAGE_OPTIONS,
} from "./media.static";

export type MediaFilterState = {
  search: string;
  category: string;
  page: string;
  sort: SortOption;
};

type Props = {
  value: MediaFilterState;
  onChange: (next: MediaFilterState) => void;
};

const toComboItems = (
  options: readonly { id: string; label: string }[],
): ComboOption[] =>
  options
    .filter((item) => item.id !== "all")
    .map((item) => ({ id: item.id, label: item.label }));

const CATEGORY_ITEMS = toComboItems(MEDIA_CATEGORY_OPTIONS);
const PAGE_ITEMS = toComboItems(MEDIA_PAGE_OPTIONS);
const SORT_ITEMS: SortOption[] = ["newest", "oldest"];
const SORT_LABELS: Partial<Record<SortOption, string>> = {
  newest: "جدیدترین",
  oldest: "قدیمی‌ترین",
};

const dropdownClassName =
  "w-full min-w-0 @min-[40rem]:max-w-[13rem] @min-[40rem]:min-w-[10rem] @min-[40rem]:flex-[1_0_10rem]";

const MediaFilters = ({ value, onChange }: Props) => {
  const sortToggle = (className: string) => (
    <SortToggle
      sort={value.sort}
      SortItems={SORT_ITEMS}
      SortLabels={SORT_LABELS}
      onChange={(sort) => onChange({ ...value, sort })}
      className={className}
    />
  );

  return (
    <div className="@container w-full min-w-0">
      <div className="gap-8x @min-[40rem]:gap-16x flex w-full min-w-0 flex-col @min-[64rem]:flex-row @min-[64rem]:items-center @min-[64rem]:justify-between">
        <div className="gap-8x @min-[40rem]:gap-16x flex min-w-0 flex-1 flex-col @min-[64rem]:flex-row @min-[64rem]:flex-wrap @min-[64rem]:items-center">
          <div className="gap-8x @min-[40rem]:gap-16x flex w-full min-w-0 flex-col @min-[40rem]:flex-row @min-[40rem]:items-center @min-[40rem]:justify-between @min-[64rem]:w-auto @min-[64rem]:justify-start">
            <div className="w-full min-w-0 @min-[40rem]:w-[min(100%,24rem)] @min-[40rem]:max-w-[24rem] @min-[40rem]:min-w-[14rem] @min-[40rem]:flex-none @min-[64rem]:flex-[1_1_18rem]">
              <SearchBar
                search={value.search}
                onSearchChange={(search) =>
                  onChange({ ...value, search: search ?? "" })
                }
                placeholder="جستجو براساس نام یا عنوان رسانه..."
                className="w-full min-w-0 flex-none"
                clear
              />
            </div>
            {sortToggle(
              "h-11 w-full shrink-0 justify-center @min-[40rem]:h-auto @min-[40rem]:w-auto @min-[64rem]:hidden",
            )}
          </div>

          <div className="gap-8x @min-[40rem]:gap-16x flex w-full min-w-0 flex-col @min-[40rem]:flex-row @min-[40rem]:flex-wrap">
            <div className={dropdownClassName}>
              <FilterDropDown
                items={CATEGORY_ITEMS}
                title="دسته‌بندی: همه موارد"
                value={value.category === "all" ? null : value.category}
                className="w-full min-w-0 [&>span]:block [&>span]:min-w-0 [&>span]:truncate"
                onChange={(item) =>
                  onChange({
                    ...value,
                    category: item?.id == null ? "all" : String(item.id),
                  })
                }
              />
            </div>
            <div className={dropdownClassName}>
              <FilterDropDown
                items={PAGE_ITEMS}
                title="صفحه‌ها: همه موارد"
                value={value.page === "all" ? null : value.page}
                className="w-full min-w-0 [&>span]:block [&>span]:min-w-0 [&>span]:truncate"
                onChange={(item) =>
                  onChange({
                    ...value,
                    page: item?.id == null ? "all" : String(item.id),
                  })
                }
              />
            </div>
          </div>
        </div>

        {sortToggle(
          "hidden h-11 w-full shrink-0 justify-center @min-[64rem]:flex @min-[64rem]:h-auto @min-[64rem]:w-auto",
        )}
      </div>
    </div>
  );
};

export default MediaFilters;
