"use client";

import { createListFilter } from "@/components/ListFiltersToolbar";
import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { useListContainer } from "st/components/ListContainer";
import { SearchBar } from "st/components/Table";
import { FUND_ACCOUNT_TYPE_OPTIONS } from "./fund.types";

const TYPE_FILTER = createListFilter("type", "نوع حساب: همه انواع", [
  ...FUND_ACCOUNT_TYPE_OPTIONS,
]);

const MISMATCHED_FILTER = createListFilter("mismatchedOnly", "مغایرت: همه", [
  { id: "true", label: "فقط دارای مغایرت" },
]);

const FILTERS = [TYPE_FILTER, MISMATCHED_FILTER];

/**
 * فیلترها از API: search، type، mismatchedOnly.
 * سورت در قرارداد API نیست.
 */
export default function AccountingFundBalanceDiscrepancyFilters() {
  const { filters, setFilters } = useListContainer();

  return (
    <div className="@container w-full min-w-0">
      <div className="gap-8x @min-[40rem]:gap-16x flex min-w-0 flex-1 flex-col @min-[40rem]:flex-row @min-[40rem]:flex-wrap">
        <div className="w-full min-w-0 @min-[40rem]:max-w-[24rem] @min-[40rem]:min-w-[14rem] @min-[40rem]:flex-[1_1_18rem]">
          <SearchBar
            search={
              typeof filters.search === "string" ? filters.search : undefined
            }
            onSearchChange={(search) => setFilters({ search }, "add")}
            placeholder="جستجو براساس نام حساب"
            className="w-full min-w-0 flex-none"
            clear
          />
        </div>
        {FILTERS.map(({ key, title, items }) => {
          const value = filters[key];
          return (
            <div
              key={key}
              className="w-full min-w-0 @min-[40rem]:max-w-[13rem] @min-[40rem]:min-w-[10rem] @min-[40rem]:flex-[1_0_10rem]"
            >
              <FilterDropDown
                title={title}
                items={items}
                value={typeof value === "string" ? value : null}
                onChange={(option) =>
                  setFilters(
                    {
                      [key]:
                        option?.id == null || String(option.id) === "all"
                          ? undefined
                          : String(option.id),
                    },
                    "add",
                  )
                }
                className="w-full min-w-0 @min-[40rem]:max-w-[20rem] [&>span]:block [&>span]:min-w-0 [&>span]:truncate"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
