import { useLayoutEffect, useRef, useState } from "react";
import {
  isPanelInLayout,
  resolveWorkspaceLayoutMode,
  type WorkspaceLayoutMode,
  type WorkspacePanel,
} from "../layout/workspaceLayout";

/**
 * E-41-F-1 responsive layout: layout mode from the workspace section width
 * and the drawer state of the panels that are not in the layout.
 */
export function useWorkspaceLayout() {
  // The mode follows the workspace <section> width (ResizeObserver). Drawers
  // overlay the page (fixed), so they never change that width: no loop.
  // The canvas reports its size only once the first mode is known, so the
  // initial Fit uses the final layout.
  const sectionRef = useRef<HTMLElement>(null);
  const [layout, setLayout] = useState<{
    mode: WorkspaceLayoutMode;
    ready: boolean;
  }>({ mode: "desktop", ready: false });
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const measure = () => {
      const width = section.getBoundingClientRect().width;
      setLayout((previous) => {
        const mode =
          resolveWorkspaceLayoutMode(
            width,
            previous.ready ? previous.mode : null,
          ) ?? previous.mode;
        return previous.ready && mode === previous.mode
          ? previous
          : { mode, ready: true };
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(section);
    return () => observer.disconnect();
  }, []);
  const layoutMode = layout.mode;
  const [openPanel, setOpenPanel] = useState<WorkspacePanel | null>(null);
  // A panel back in the layout closes its drawer (no surprise reopen);
  // adjusted during render on a mode change (no effect, no extra commit).
  const [drawerLayoutMode, setDrawerLayoutMode] = useState(layoutMode);
  if (drawerLayoutMode !== layoutMode) {
    setDrawerLayoutMode(layoutMode);
    if (openPanel && isPanelInLayout(openPanel, layoutMode)) {
      setOpenPanel(null);
    }
  }
  const drawerPanel =
    openPanel && !isPanelInLayout(openPanel, layoutMode) ? openPanel : null;
  const closeDrawer = () => setOpenPanel(null);
  const drawerOpenChange = (open: boolean) => {
    if (!open) closeDrawer();
  };
  const drawerPanels = (["settings", "palette", "layers"] as const).filter(
    (panel) => !isPanelInLayout(panel, layoutMode),
  );

  return {
    sectionRef,
    layout,
    layoutMode,
    drawerPanel,
    drawerPanels,
    setOpenPanel,
    closeDrawer,
    drawerOpenChange,
  };
}
