"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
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

const currentSearchString = () => {
  if (typeof window === "undefined") return "";
  return window.location.search.startsWith("?")
    ? window.location.search.slice(1)
    : window.location.search;
};

/**
 * Optional URL sync for list filters.
 * `?f_status=open` ↔ `{ status: "open" }` when prefix is `"f_"`.
 *
 * Writes with `history.replaceState` (not Next router) so query-only updates
 * do not soft-navigate and flash the document title / remount the page.
 */
export function useUrlFilters({
  prefix,
  keys,
  defaultFilters = {},
  onChange,
}: Options) {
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
    const currentSearch = currentSearchString();
    const nextSearch = writePrefixedFilters(
      currentSearch,
      prefix,
      next,
      keys,
    );
    if (nextSearch === currentSearch) return;
    const url = nextSearch ? `${pathname}?${nextSearch}` : pathname;
    window.history.replaceState(window.history.state, "", url);
  };

  // Next.js navigations (sidebar / link) → state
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
    // only react to URL search changes from the router
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, prefix, keys]);

  // Keep filters in sync if the URL changes without Next router (back/forward)
  useEffect(() => {
    if (!prefix) return;

    const onPopState = () => {
      setFiltersState((current) => {
        const next = filtersFromUrl({
          current,
          fromUrl: readPrefixedFilters(
            new URLSearchParams(currentSearchString()),
            prefix,
            keys,
          ),
          defaultFilters,
          allowedKeys: keys,
        });
        if (!filtersChanged(current, next)) return current;
        onChange?.();
        return next;
      });
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefix, keys]);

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
