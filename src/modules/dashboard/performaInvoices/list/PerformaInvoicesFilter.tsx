"use client";

import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { useListContainer } from "st/components/ListContainer";
import { SearchBar, SortToggle } from "st/components/Table";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";
import { PROFORMA_STATUS_LABELS, type ProformaSort } from "../proforma.types";

const ALL_STATUSES = "all";
const STATUS_TITLE = "وضعیت: همه وضعیت‌ها";
const STATUS_ITEMS = [
  { id: ALL_STATUSES, label: STATUS_TITLE },
  ...Object.entries(PROFORMA_STATUS_LABELS).map(([id, label]) => ({
    id,
    label,
  })),
];

const SORT_OPTIONS: Record<ProformaSort, SortOption> = {
  newest: "newest",
  amount: "amount_desc",
};
const SORT_ITEMS: SortOption[] = [SORT_OPTIONS.newest, SORT_OPTIONS.amount];
const SORT_LABELS: Partial<Record<SortOption, string>> = {
  [SORT_OPTIONS.newest]: "جدیدترین",
  [SORT_OPTIONS.amount]: "مبلغ",
};

const PerformaInvoicesFilter = () => {
  const { filters, setFilters } = useListContainer();
  const status = typeof filters.status === "string" ? filters.status : null;
  const sort: ProformaSort = filters.sort === "amount" ? "amount" : "newest";

  return (
    <div className="gap-16x px-16x flex flex-col justify-between lg:flex-row">
      <SearchBar
        className="md:max-w-[500px]"
        placeholder="جستجو با کد پیش‌فاکتور، نام مشتری، شماره تماس، عنوان فرصت فروش ..."
        search={typeof filters.search === "string" ? filters.search : undefined}
        onSearchChange={(search) => setFilters({ search }, "add")}
        clear
      />
      <div className="gap-8x flex flex-col-reverse items-center sm:flex-row sm:self-start">
        <FilterDropDown
          title={STATUS_TITLE}
          items={STATUS_ITEMS}
          value={status}
          onChange={(option) =>
            setFilters(
              {
                status:
                  option?.id == null || option.id === ALL_STATUSES
                    ? undefined
                    : String(option.id),
              },
              "add",
            )
          }
          className="w-full sm:w-auto sm:max-w-[200px] min-w-[200px]"
        />
        <SortToggle
          sort={SORT_OPTIONS[sort]}
          SortItems={SORT_ITEMS}
          SortLabels={SORT_LABELS}
          onChange={(next) =>
            setFilters(
              { sort: next === SORT_OPTIONS.amount ? "amount" : undefined },
              "add",
            )
          }
          className="sm:w-ft w-full"
        />
      </div>
    </div>
  );
};

export default PerformaInvoicesFilter;
