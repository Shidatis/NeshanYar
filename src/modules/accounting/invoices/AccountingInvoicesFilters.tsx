"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import Checkbox from "st/components/Form/Checkbox";
import { useListContainer } from "st/components/ListContainer";
import { INVOICE_STATUS_META, INVOICE_TYPE_META } from "./invoices.types";

const TYPE_FILTER = createListFilter(
  "type",
  "نوع: همه انواع",
  Object.entries(INVOICE_TYPE_META).map(([id, { label }]) => ({ id, label })),
);

const STATUS_FILTER = createListFilter(
  "status",
  "وضعیت: همه وضعیت‌ها",
  Object.entries(INVOICE_STATUS_META).map(([id, { label }]) => ({
    id,
    label,
  })),
);

export default function AccountingInvoicesFilters() {
  const { filters, setFilters } = useListContainer();
  const includeCancelled = filters.includeCancelled === "true";

  return (
    <div className="gap-8x grid min-w-0">
      <ListFiltersToolbar
        searchPlaceholder="جستجو براساس شماره فاکتور، نام شخص یا توضیحات..."
        filters={[TYPE_FILTER, STATUS_FILTER]}
        sortFilterKey="sort"
      />
      <Checkbox
        label="نمایش فاکتورهای باطل‌شده در کنار فاکتورهای فعال"
        value={includeCancelled}
        onChange={(checked) =>
          setFilters(
            { includeCancelled: checked ? "true" : undefined },
            "add",
          )
        }
        size="md"
      />
    </div>
  );
}
