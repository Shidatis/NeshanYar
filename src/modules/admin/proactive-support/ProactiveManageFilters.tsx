"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import { useMemo } from "react";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import type {
  ProactiveOptionsResponse,
  ProactiveRuleKind,
} from "./proactiveSupport.types";

const STATUS_FILTER = createListFilter("enabled", "وضعیت: همه موارد", [
  { id: "all", label: "همه موارد" },
  { id: "true", label: "فعال" },
  { id: "false", label: "غیرفعال" },
]);

const PRIORITY_FILTER = createListFilter("priority", "اولویت رسیدگی: همه موارد", [
  { id: "all", label: "همه موارد" },
  { id: "normal", label: "عادی" },
  { id: "urgent", label: "فوری" },
]);

type Props = {
  kind: ProactiveRuleKind;
};

const ProactiveManageFilters = ({ kind }: Props) => {
  const { data: optionsResponse } = useApiQuery<ProactiveOptionsResponse>({
    url: GetApi.adminProactiveSupportOptions.url,
    queryKey: GetApi.adminProactiveSupportOptions.key,
    queryOptions: { enabled: kind === "signal" },
    hasToast: false,
  });

  const groupFilter = useMemo(() => {
    if (kind !== "signal") return null;
    const groups = optionsResponse?.data?.groups ?? [];
    return createListFilter("group", "نوع سیگنال: همه موارد", [
      { id: "all", label: "همه موارد" },
      ...groups.map((group) => ({
        id: group.code,
        label: group.title,
      })),
    ]);
  }, [kind, optionsResponse]);

  return (
    <ListFiltersToolbar
      searchPlaceholder="جستجو خطا یا سیگنال ..."
      filters={[
        ...(groupFilter ? [groupFilter] : []),
        STATUS_FILTER,
        PRIORITY_FILTER,
      ]}
      sortFilterKey="sort"
    />
  );
};

export default ProactiveManageFilters;
