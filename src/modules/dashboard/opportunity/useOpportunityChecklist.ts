"use client";

import { useCallback, useEffect, useState } from "react";

export const OPPORTUNITY_CHECKLIST_STORAGE_KEY =
  "ny:opportunity-setup-checklist";

export type OpportunityChecklistState = {
  open: boolean;
  completedIds: string[];
};

const DEFAULT_STATE: OpportunityChecklistState = {
  open: true,
  completedIds: [],
};

function readStorage(): OpportunityChecklistState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(OPPORTUNITY_CHECKLIST_STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<OpportunityChecklistState>;
    return {
      open: typeof parsed.open === "boolean" ? parsed.open : DEFAULT_STATE.open,
      completedIds: Array.isArray(parsed.completedIds)
        ? parsed.completedIds.filter((id): id is string => typeof id === "string")
        : DEFAULT_STATE.completedIds,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function writeStorage(state: OpportunityChecklistState) {
  try {
    window.localStorage.setItem(
      OPPORTUNITY_CHECKLIST_STORAGE_KEY,
      JSON.stringify(state),
    );
  } catch {
    // نادیده: حالت private / پر بودن حافظه
  }
}

export function useOpportunityChecklist() {
  const [state, setState] = useState<OpportunityChecklistState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(readStorage());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(state);
  }, [state, hydrated]);

  const openChecklist = useCallback(() => {
    setState((prev) => ({ ...prev, open: true }));
  }, []);

  const closeChecklist = useCallback(() => {
    setState((prev) => ({ ...prev, open: false }));
  }, []);

  const toggleItem = useCallback((id: string) => {
    setState((prev) => {
      const has = prev.completedIds.includes(id);
      return {
        ...prev,
        completedIds: has
          ? prev.completedIds.filter((itemId) => itemId !== id)
          : [...prev.completedIds, id],
      };
    });
  }, []);

  const isCompleted = useCallback(
    (id: string) => state.completedIds.includes(id),
    [state.completedIds],
  );

  return {
    open: state.open,
    completedIds: state.completedIds,
    openChecklist,
    closeChecklist,
    toggleItem,
    isCompleted,
  };
}