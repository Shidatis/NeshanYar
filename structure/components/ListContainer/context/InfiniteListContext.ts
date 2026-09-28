"use client";
import { createContext, useContext } from "react";
import { IInfiniteListContextValue } from "../types/InfiniteListContainer.types";

export const InfiniteListContext = createContext<
  IInfiniteListContextValue | undefined
>(undefined);

export function useInfiniteList() {
  const context = useContext(InfiniteListContext);
  if (!context) {
    throw new Error(
      "useInfiniteList must be used within InfiniteListContainer",
    );
  }
  return context;
}
