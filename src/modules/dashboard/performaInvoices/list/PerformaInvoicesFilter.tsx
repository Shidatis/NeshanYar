"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import { useListContainer } from "st/components/ListContainer";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";
import { PROFORMA_STATUS_LABELS, type ProformaSort } from "../proforma.types";

const STATUS_FILTER = createListFilter(
  "status",
  "وضعیت:همه وضعیت‌ها",
  Object.entries(PROFORMA_STATUS_LABELS).map(([id, label]) => ({
    id,
    label,
  })),
);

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
  const sort: ProformaSort = filters.sort === "amount" ? "amount" : "newest";

  return (
    <ListFiltersToolbar
      searchPlaceholder="جستجو با کد پیش‌فاکتور، نام مشتری، شماره تماس، عنوان فرصت فروش ..."
      filters={[STATUS_FILTER]}
      sortItems={SORT_ITEMS}
      sortLabels={SORT_LABELS}
      sort={SORT_OPTIONS[sort]}
      onSortChange={(next) =>
        setFilters(
          { sort: next === SORT_OPTIONS.amount ? "amount" : undefined },
          "add",
        )
      }
    />
  );
};

export default PerformaInvoicesFilter;
