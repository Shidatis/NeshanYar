"use client";
import { getAppearanceTargetIds } from "@/modules/dashboard/sketch/domain/groups/appearanceTargets";
import { memo } from "react";

import { useSyncExternalStore, type MouseEvent } from "react";
import { ColorSwatch } from "react-aria-components";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import {
  sameColor,
  validateAppearanceTargets,
} from "@/modules/dashboard/sketch/operations/set-item-appearance/definition";
import {
  applyAppearance,
  getSharedColor,
  readFill,
  readStrokeColor,
  applyImportedSvgFill,
  type AppearanceResult,
} from "./appearanceModel";
import { getActiveTextFill } from "@/modules/dashboard/sketch/domain/text/charFills";

const noopSubscribe = () => () => {};

type Props = {
  session: SketchSession;
  colors: string[];
  grid?: boolean;
};

export const PALETTE_UNSUPPORTED_MESSAGE =
  "رنگ فقط برای مستطیل، بیضی، چندضلعی، ستاره و متن قابل تغییر است.";

/** Palette action for one swatch; null color = "no color". */
export function applyPaletteColor(
  session: SketchSession,
  color: string | null,
  button: "left" | "right",
): AppearanceResult {
  // Stage 40-D: while a text is being edited the palette targets it (a new
  // text is not selected yet); fill then honours the saved text range.
  const edit = session.textEdit?.getSnapshot();
  const ids = edit
    ? [edit.draft.id]
    : session.editorStore.getState().selectedIds;
  return applyAppearance(session, ids, {
    target: button === "left" ? "fill" : "stroke-color",
    value: color,
  });
}

/**
 * Event routing (react-aria usePress, installed source):
 * onPress only starts for `button === 0`, so a right click never reaches
 * onPress; it only fires `contextmenu`. On macOS, Ctrl+left-click is
 * button 0 *and* opens the context menu, so it would hit both handlers:
 * that press is ignored here and handled as a right click only.
 */
export function isContextMenuPress(
  event: { ctrlKey: boolean },
  platform: string = typeof navigator === "undefined" ? "" : navigator.platform,
): boolean {
  return event.ctrlKey && /^Mac/i.test(platform);
}

const sameKey = (a: string | null | undefined, b: string | null) =>
  typeof a === "string" && b !== null ? sameColor(a, b) : a === b;

/**
 * Color palette on the session (stage 38-R-4).
 * Left click: fill. Right click: stroke color only.
 * The first "no color" button removes fill (left) / stroke (right).
 */
function SketchColorPalette({ session, colors, grid }: Props) {
  const document = useSyncExternalStore(
    session.documentStore.subscribe,
    () => session.documentStore.getState().getDocument(),
    () => session.documentStore.getState().getDocument(),
  );

  const selectedIds = useSyncExternalStore(
    session.editorStore.subscribe,
    () => session.editorStore.getState().selectedIds,
    () => session.editorStore.getState().selectedIds,
  );

  const textEdit = useSyncExternalStore(
    session.textEdit?.subscribe ?? noopSubscribe,
    () => session.textEdit?.getSnapshot() ?? null,
    () => null,
  );

  const validity = textEdit
    ? "ok"
    : validateAppearanceTargets(document.items, selectedIds);
  const canPaintImported =
    selectedIds.length > 0 &&
    getAppearanceTargetIds(document.items, selectedIds).every((id) => {
      const item = document.items.find((i) => i.id === id);

      return (
        !!item &&
        item.visible &&
        (item.type === "svg" ||
          validateAppearanceTargets(document.items, [id]) === "ok")
      );
    });

  const hasSelection = validity !== "empty";
  // Mixed / unsupported selections are rejected by the operation;
  // the reason stays visible while that selection is active.
  const unsupported = validity === "unsupported" && !canPaintImported;

  const sharedFill = textEdit
    ? getActiveTextFill(
        textEdit.draft.text,
        textEdit.draft.charFills,
        textEdit.draft.fill,
        textEdit.range,
      )
    : validity === "ok" || canPaintImported
      ? getSharedColor(document.items, selectedIds, readFill)
      : undefined;
  const sharedStroke = textEdit
    ? (textEdit.draft.stroke?.color ?? null)
    : validity === "ok" || canPaintImported
      ? getSharedColor(document.items, selectedIds, readStrokeColor)
      : undefined;

  const run = (color: string | null, button: "left" | "right") => {
    if (
      !textEdit &&
      button === "left" &&
      validity === "unsupported" &&
      canPaintImported
    ) {
      void applyImportedSvgFill(session, selectedIds, color).catch(
        console.error,
      );

      return;
    }

    applyPaletteColor(session, color, button);
  };

  const onContextMenu =
    (color: string | null) => (event: MouseEvent<HTMLElement>) => {
      event.preventDefault();
      if (!hasSelection) return;
      run(color, "right");
    };

  const swatches: (string | null)[] = [null, ...colors];

  return (
    <div className="relative flex h-full shrink-0">
      <div
        aria-label="پالت رنگ داخلی"
        className={grid ? "flex max-h-80 flex-wrap gap-1 overflow-y-auto" : "flex h-full w-10 shrink-0 scrollbar-none flex-col gap-0 overflow-y-auto"}
      >
        {swatches.map((color, index) => {
          const isFill = sharedFill !== "mixed" && sameKey(sharedFill, color);
          const isStroke =
            sharedStroke !== "mixed" && sameKey(sharedStroke, color);

          return (
            <div
              key={`${color ?? "none"}-${index}`}
              className="contents"
              onContextMenu={onContextMenu(color)}
            >
              <Button
                aria-label={
                  color === null
                    ? "حذف رنگ داخلی (کلیک راست: حذف حاشیه)"
                    : `اعمال رنگ ${color}`
                }
                aria-pressed={isFill}
                data-fill-marker={isFill ? "" : undefined}
                data-stroke-marker={isStroke ? "" : undefined}
                isDisabled={!hasSelection}
                onPress={(event) => {
                  if (isContextMenuPress(event)) return;
                  run(color, "left");
                }}
                className={cn(
                  `border-border-default relative h-fit shrink-0 rounded-none border  bg-transparent p-0!`,
                  "cursor-pointer outline-none",
                  "focus-visible:ring-primary-500 focus-visible:ring-2",
                  "disabled:cursor-not-allowed",
                  isFill && "border-primary-500",
                  isStroke && "ring-primary-500 ring-2 ring-inset",
                )}
              >
                {color === null ? (
                  <span className="relative block h-8 w-10 shrink-0 overflow-hidden bg-white">
                    <span className="absolute top-1/2 left-1/2 h-px w-12 -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-red-600" />
                  </span>
                ) : (
                  <ColorSwatch
                    color={color}
                    className="h-8 w-10 shrink-0 p-0! opacity-100"
                  />
                )}
              </Button>
            </div>
          );
        })}
      </div>
      {hasSelection && unsupported && (
        <p
          role="status"
          className="caption-sm rounded-8r bg-surface-inverse p-8x text-font-inverse dark:bg-surface-subtle dark:text-font-default absolute end-full top-2 z-10 me-2 w-48"
        >
          {PALETTE_UNSUPPORTED_MESSAGE}
        </p>
      )}
    </div>
  );
}

export default memo(SketchColorPalette);
