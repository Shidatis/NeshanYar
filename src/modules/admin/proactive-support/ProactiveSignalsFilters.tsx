"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import { useMemo } from "react";
import Checkbox from "st/components/Form/Checkbox";
import { useListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import type { ProactiveOptionsResponse } from "./proactiveSupport.types";

type Props = {
  showSignalTypeFilter?: boolean;
};

const ProactiveSignalsFilters = ({ showSignalTypeFilter = false }: Props) => {
  const { filters, setFilters } = useListContainer();
  const urgentOnly = filters.urgentOnly === "true";

  const { data: optionsResponse } = useApiQuery<ProactiveOptionsResponse>({
    url: GetApi.adminProactiveSupportOptions.url,
    queryKey: GetApi.adminProactiveSupportOptions.key,
    queryOptions: { enabled: showSignalTypeFilter },
    hasToast: false,
  });

  const signalTypeFilter = useMemo(() => {
    if (!showSignalTypeFilter) return null;
    const groups = optionsResponse?.data?.groups ?? [];
    return createListFilter("group", "نوع سیگنال: همه موارد", [
      { id: "all", label: "همه موارد" },
      ...groups.map((group) => ({
        id: group.code,
        label: group.title,
      })),
    ]);
  }, [optionsResponse, showSignalTypeFilter]);

  return (
    <div className="gap-8x grid min-w-0">
      <ListFiltersToolbar
        searchPlaceholder="جستجو بر اساس نام مشتری یا میزکار"
        filters={signalTypeFilter ? [signalTypeFilter] : []}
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
