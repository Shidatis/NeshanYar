"use client";
import { createContext, useContext } from "react";
import { IListContextValue } from "../types/ListContainer.types";

export const ListContainerContext = createContext<
  IListContextValue | undefined
>(undefined);

export function useListContainer() {
  const context = useContext(ListContainerContext);
  if (!context) {
    throw new Error("useListContainer must be used within ListContainer");
  }
  return context;
}
