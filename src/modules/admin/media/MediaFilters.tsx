"use client";

import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { useListContainer } from "st/components/ListContainer";
import { SearchBar, SortToggle } from "st/components/Table";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import { useMemo } from "react";
import {
  MEDIA_CATEGORY_OPTIONS,
  MEDIA_PAGE_OPTIONS,
  mediaStaticComboItems,
} from "./media.static";
import type { MediaOptionsResponse } from "./media.types";

export const MEDIA_URL_FILTER_KEYS = [
  "search",
  "type",
  "category",
  "displayPage",
  "sort",
] as const;

const MEDIA_SORTS = ["newest", "oldest", "title", "size"] as const;
type MediaSort = (typeof MEDIA_SORTS)[number];

const isMediaSort = (value: unknown): value is MediaSort =>
  typeof value === "string" &&
  (MEDIA_SORTS as readonly string[]).includes(value);

const toComboItems = (
  options: readonly { value: string; label: string }[] | undefined,
): ComboOption[] =>
  (options ?? []).map((item) => ({ id: item.value, label: item.label }));

const dropdownClassName =
  "w-full min-w-0 @min-[40rem]:max-w-[13rem] @min-[40rem]:min-w-[10rem] @min-[40rem]:flex-[1_0_10rem]";

const MediaFilters = () => {
  const { filters, setFilters } = useListContainer();
  const { data } = useApiQuery<MediaOptionsResponse>({
    url: GetApi.mediaOptions.url,
    queryKey: GetApi.mediaOptions.key,
    hasToast: false,
  });

  const options = data?.data;

  const typeItems = useMemo(
    () => toComboItems(options?.types),
    [options?.types],
  );
  const categoryItems = useMemo(
    () => mediaStaticComboItems(MEDIA_CATEGORY_OPTIONS),
    [],
  );
  const pageItems = useMemo(
    () => mediaStaticComboItems(MEDIA_PAGE_OPTIONS),
    [],
  );

  const sortItems = useMemo<SortOption[]>(() => {
    const sorts = options?.sorts ?? [];
    if (sorts.length === 0) return ["newest", "oldest"];
    return sorts
      .map((item) => item.value)
      .filter((item): item is MediaSort => isMediaSort(item));
  }, [options?.sorts]);

  const sortLabels = useMemo(() => {
    const labels: Partial<Record<SortOption, string>> = {
      newest: "جدیدترین",
      oldest: "قدیمی‌ترین",
      title: "عنوان",
      size: "حجم",
    };
    for (const item of options?.sorts ?? []) {
      if (isMediaSort(item.value)) {
        labels[item.value] = item.label;
      }
    }
    return labels;
  }, [options?.sorts]);

  const sort: SortOption = isMediaSort(filters.sort) ? filters.sort : "newest";
  const type = typeof filters.type === "string" ? filters.type : undefined;
  const category =
    typeof filters.category === "string" ? filters.category : undefined;
  const displayPage =
    typeof filters.displayPage === "string" ? filters.displayPage : undefined;
  const search = typeof filters.search === "string" ? filters.search : "";

  const sortToggle = (className: string) => (
    <SortToggle
      sort={sort}
      SortItems={sortItems}
      SortLabels={sortLabels}
      onChange={(next) =>
        setFilters({ sort: next === "newest" ? undefined : next }, "add")
      }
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
                search={search}
                onSearchChange={(next) =>
                  setFilters(
                    { search: next?.trim() ? next : undefined },
                    "add",
                  )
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
                items={typeItems}
                title="نوع رسانه: همه موارد"
                value={type ?? null}
                className="w-full min-w-0 [&>span]:block [&>span]:min-w-0 [&>span]:truncate"
                onChange={(item) =>
                  setFilters(
                    {
                      type: item?.id == null ? undefined : String(item.id),
                    },
                    "add",
                  )
                }
              />
            </div>
            <div className={dropdownClassName}>
              <FilterDropDown
                items={categoryItems}
                title="دسته‌بندی: همه موارد"
                value={category ?? null}
                className="w-full min-w-0 [&>span]:block [&>span]:min-w-0 [&>span]:truncate"
                onChange={(item) =>
                  setFilters(
                    {
                      category:
                        item?.id == null ? undefined : String(item.id),
                    },
                    "add",
                  )
                }
              />
            </div>
            <div className={dropdownClassName}>
              <FilterDropDown
                items={pageItems}
                title="صفحه‌ها: همه موارد"
                value={displayPage ?? null}
                className="w-full min-w-0 [&>span]:block [&>span]:min-w-0 [&>span]:truncate"
                onChange={(item) =>
                  setFilters(
                    {
                      displayPage:
                        item?.id == null ? undefined : String(item.id),
                    },
                    "add",
                  )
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
