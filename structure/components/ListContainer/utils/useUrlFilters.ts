"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { QueryParams } from "st/lib/api";
import {
  cleanFilters,
  filtersChanged,
  filtersFromUrl,
  readPrefixedFilters,
  writePrefixedFilters,
} from "./urlFilters";

type Options = {
  prefix?: string;
  keys?: readonly string[];
  defaultFilters?: QueryParams;
  /** Called when filters change because of URL / setFilters / reset */
  onChange?: () => void;
};

/**
 * Optional URL sync for list filters.
 * `?f_status=open` ↔ `{ status: "open" }` when prefix is `"f_"`.
 */
export function useUrlFilters({
  prefix,
  keys,
  defaultFilters = {},
  onChange,
}: Options) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  const [filters, setFiltersState] = useState<QueryParams>(() => {
    if (!prefix) return { ...defaultFilters };
    return {
      ...defaultFilters,
      ...readPrefixedFilters(new URLSearchParams(search), prefix, keys),
    };
  });

  const writeToUrl = (next: QueryParams) => {
    if (!prefix) return;
    const nextSearch = writePrefixedFilters(search, prefix, next, keys);
    if (nextSearch === search) return;
    router.replace(nextSearch ? `${pathname}?${nextSearch}` : pathname, {
      scroll: false,
    });
  };

  // URL → state (back button / external link)
  useEffect(() => {
    if (!prefix) return;

    const next = filtersFromUrl({
      current: filters,
      fromUrl: readPrefixedFilters(new URLSearchParams(search), prefix, keys),
      defaultFilters,
      allowedKeys: keys,
    });

    if (!filtersChanged(filters, next)) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFiltersState(next);
    onChange?.();
    // only react to URL search changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, prefix, keys]);

  const setFilters = (
    newFilters: Record<string, string | number | null | undefined>,
    type?: "add",
  ) => {
    const next = cleanFilters(
      type === "add" ? { ...filters, ...newFilters } : { ...newFilters },
    );
    if (!filtersChanged(filters, next)) return;
    setFiltersState(next);
    writeToUrl(next);
    onChange?.();
  };

  const resetFilters = () => {
    const next = { ...defaultFilters };
    if (!filtersChanged(filters, next)) return;
    setFiltersState(next);
    writeToUrl(next);
    onChange?.();
  };

  return { filters, setFilters, resetFilters };
}
