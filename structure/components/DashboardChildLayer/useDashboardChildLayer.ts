"use client";

import { useBreakpoint } from "st/components/Table/hook/tableHook";
import {
  isChildLayerMobileViewport,
  useDashboardChildLayerStore,
  type DashboardChildLayerItem,
} from "st/store/dashboardChildLayer";

type OpenItem = Omit<DashboardChildLayerItem, "kind">;

// در موبایل، sheetهای باز قبل از باز شدن صفحه بسته می‌شوند
export function openChildLayerPage(item: OpenItem) {
  const { push, dropActions } = useDashboardChildLayerStore.getState();
  if (isChildLayerMobileViewport()) dropActions();
  push({ ...item, kind: "page" });
}

export function openChildLayerAction(item: OpenItem) {
  useDashboardChildLayerStore.getState().push({ ...item, kind: "action" });
}

export function useIsChildLayerMobile() {
  const breakpoint = useBreakpoint();
  return breakpoint === "xs" || breakpoint === "sm";
}

export function useDashboardChildLayer() {
  const stack = useDashboardChildLayerStore((s) => s.stack);
  const push = useDashboardChildLayerStore((s) => s.push);
  const pop = useDashboardChildLayerStore((s) => s.pop);
  const replace = useDashboardChildLayerStore((s) => s.replace);
  const clear = useDashboardChildLayerStore((s) => s.clear);
  const remove = useDashboardChildLayerStore((s) => s.remove);

  return {
    stack,
    push,
    pop,
    replace,
    clear,
    remove,
    openPage: openChildLayerPage,
    openAction: openChildLayerAction,
    top: stack[stack.length - 1] ?? null,
    isOpen: stack.length > 0,
  };
}
