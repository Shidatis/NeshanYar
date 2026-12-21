/**
 * E-41-F-1 responsive workspace contract (pure: no React, DOM or stores).
 *
 * The mode is derived from the real width of the Sketch workspace container
 * (the <section> that holds the panels and the canvas column), never from
 * the window width and never from drawer state, so opening / closing a
 * drawer cannot feed back into the mode.
 *
 * - desktop: palette + settings + canvas + layers (unchanged layout);
 * - compact: settings leaves the layout (drawer); palette + layers stay;
 * - narrow : settings, palette and layers leave the layout (drawers); the
 *            canvas takes the full width.
 */
export type WorkspaceLayoutMode = "desktop" | "compact" | "narrow";
export type WorkspacePanel = "settings" | "palette" | "layers";

/** Fixed panel widths (CSS px) as rendered by the existing components. */
export const WORKSPACE_PANEL_WIDTH = {
  palette: 40,
  settings: 328,
  layers: 300,
} as const;

/**
 * Minimum usable canvas column width (CSS px): fits the canvas footer
 * (zoom label + stepper min 140 + Fit, ~290) and leaves a usable drawing
 * area; the canvas toolbar scrolls horizontally below its ~792 px natural
 * width instead of crushing its tabs.
 */
export const MIN_CANVAS_WIDTH = 560;

/** Growing back to a wider mode needs this much extra width (no flicker). */
export const WORKSPACE_LAYOUT_HYSTERESIS = 24;

/** Container width that fits palette + layers + the minimum canvas. */
export const COMPACT_MIN_WIDTH =
  MIN_CANVAS_WIDTH + WORKSPACE_PANEL_WIDTH.palette + WORKSPACE_PANEL_WIDTH.layers;

/** Container width that also fits the settings panel. */
export const DESKTOP_MIN_WIDTH =
  COMPACT_MIN_WIDTH + WORKSPACE_PANEL_WIDTH.settings;

const RANK: Record<WorkspaceLayoutMode, number> = {
  narrow: 0,
  compact: 1,
  desktop: 2,
};

function modeAt(width: number, extra: number): WorkspaceLayoutMode {
  if (width >= DESKTOP_MIN_WIDTH + extra) return "desktop";
  if (width >= COMPACT_MIN_WIDTH + extra) return "compact";
  return "narrow";
}

/**
 * Layout mode for a container width. A narrower mode applies as soon as
 * the width drops below its threshold; a wider mode only once the width
 * clears the threshold by WORKSPACE_LAYOUT_HYSTERESIS. Invalid widths
 * (0, negative, NaN, Infinity) keep the previous mode (null = unknown).
 */
export function resolveWorkspaceLayoutMode(
  width: number,
  previous: WorkspaceLayoutMode | null,
): WorkspaceLayoutMode | null {
  if (!Number.isFinite(width) || width <= 0) return previous;

  const plain = modeAt(width, 0);
  if (previous === null || plain === previous) return plain;
  if (RANK[plain] < RANK[previous]) return plain;

  const grown = modeAt(width, WORKSPACE_LAYOUT_HYSTERESIS);
  return RANK[grown] > RANK[previous] ? grown : previous;
}

/** Whether a panel is part of the permanent layout in a mode. */
export function isPanelInLayout(
  panel: WorkspacePanel,
  mode: WorkspaceLayoutMode,
): boolean {
  if (mode === "desktop") return true;
  if (mode === "compact") return panel !== "settings";
  return false;
}
