"use client";

import { useContext } from "react";
import { InfiniteListContext } from "../context/InfiniteListContext";
import { ListContainerContext } from "../context/ListContainerContext";

export function useListFilters() {
  const list = useContext(ListContainerContext);
  const infinite = useContext(InfiniteListContext);
  const source = list ?? infinite;

  if (!source) {
    throw new Error(
      "useListFilters must be used within ListContainer or InfiniteListContainer",
    );
  }

  return {
    filters: source.filters,
    setFilters: source.setFilters,
  };
}
