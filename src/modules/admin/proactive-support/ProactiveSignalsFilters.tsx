"use client";

import ListFiltersToolbar from "@/components/ListFiltersToolbar";
import Checkbox from "st/components/Form/Checkbox";
import { useListContainer } from "st/components/ListContainer";

const ProactiveSignalsFilters = () => {
  const { filters, setFilters } = useListContainer();
  const urgentOnly = filters.urgentOnly === "true";

  return (
    <div className="gap-8x grid min-w-0">
      <ListFiltersToolbar
        searchPlaceholder="جستجو بر اساس نام مشتری یا میزکار"
        filters={[]}
        sortFilterKey="sort"
      />
      <Checkbox
        label="فقط موارد فوری نمایش داده شود"
        value={urgentOnly}
        onChange={(checked) =>
          setFilters({ urgentOnly: checked ? "true" : undefined }, "add")
        }
        size="md"
      />
    </div>
  );
};

export default ProactiveSignalsFilters;
