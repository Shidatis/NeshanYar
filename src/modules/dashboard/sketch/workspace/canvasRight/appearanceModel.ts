import { getAppearanceTargetIds } from "@/modules/dashboard/sketch/domain/groups/appearanceTargets";
import { isAppearanceEditable } from "@/modules/dashboard/sketch/operations/set-item-appearance/definition";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import type { SketchItem } from "@/modules/dashboard/sketch/domain/documents";
import type {
  StrokeJoin,
  StrokePosition,
} from "@/modules/dashboard/sketch/domain/documents/appearance";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";
import {
  normalizeHexColor,
  isValidHexColor,
  nextStroke,
  validateAppearanceTargets,
} from "@/modules/dashboard/sketch/operations/set-item-appearance/definition";
import { applyFillToText } from "@/modules/dashboard/sketch/domain/text/charFills";
import { paintImportedSvgAppearance } from "@/modules/dashboard/sketch/commands/import-svg/paintImportedSvg";
// Same module-level registry pattern as Settings and Layers.
const registry = createSketchOperationRegistry();

export type AppearanceTarget =
  | { target: "fill"; value: string | null }
  | { target: "stroke-color"; value: string | null }
  | { target: "stroke-width"; value: number }
  | { target: "stroke-join"; value: StrokeJoin }
  | { target: "stroke-position"; value: StrokePosition }
  | { target: "stroke-mode"; value: "hairline" | "normal" };

export type AppearanceResult = "applied" | "noop" | "empty" | "unsupported";

// Recolor existing SVG paints without filling open lines or outlining stars.
export function paintTargetIds(items: readonly SketchItem[], ids: readonly string[], change: AppearanceTarget) {
  const byId = new Map(items.map(item => [item.id, item]));
  const key = change.target === "fill" ? "fill" : "stroke";
  return [...new Set(ids.flatMap(id => {
    if (byId.get(id)?.type !== "group") return [id];
    const members = getAppearanceTargetIds(items, [id]);
    const painted = members.filter(member => {
      const item = byId.get(member);
      return item?.type === "svg" && item.importedAppearance?.[key];
    });
    if (!painted.length) return members;
    const keep = new Set(painted);
    return members.filter(member => {
      const item = byId.get(member);
      return item?.type !== "svg" || !item.importedAppearance || keep.has(member);
    });
  }))];
}

/**
 * Applies one appearance change to the given ids through the
 * registered "set-item-appearance" operation (one history entry).
 * Unsupported / hidden / missing members reject the whole batch.
 * Selection is never changed.
 */
export function applyAppearance(
  session: SketchSession,
  ids: readonly string[],
  change: AppearanceTarget,
): AppearanceResult {
  const edited = applyAppearanceToTextEdit(session, ids, change);
  if (edited !== null) return edited;

  const document = session.documentStore.getState().getDocument();
  ids = paintTargetIds(document.items, ids, change);
  const hasImportedSvg = document.items.some(
    (item) =>
      ids.includes(item.id) &&
      item.type === "svg" &&
      !isAppearanceEditable(item),
  );

  if (hasImportedSvg) {
    void applyImportedSvgAppearance(session, ids, change).catch(console.error);

    return "noop";
  }
  const validity = validateAppearanceTargets(document.items, ids);
  if (validity !== "ok") return validity;

  const result = registry.buildChange(
    "set-item-appearance",
    { document, selectedIds: session.editorStore.getState().selectedIds },
    { ids: [...ids], ...change },
  );

  if (!result) return "noop";

  session.documentStore.getState().applyChange(result, "ظاهر اشکال تغییر کرد");
  return "applied";
}

/**
 * Stage 40-D: while a text is being edited, appearance changes for it go to
 * the edit-session draft (committed with the session, one History entry).
 * Fill uses the saved textarea range (DesignNext applyFillFromPanel): only
 * that range is recolored; without a range the whole text. Returns null when
 * the change is not for the edited text.
 */
export function applyAppearanceToTextEdit(
  session: SketchSession,
  ids: readonly string[],
  change: AppearanceTarget,
): AppearanceResult | null {
  const edit = session.textEdit?.getSnapshot();
  if (!edit || ids.length !== 1 || ids[0] !== edit.draft.id) return null;

  const draft = edit.draft;
  let next = draft;

  if (change.target === "fill") {
    if (change.value !== null && !isValidHexColor(change.value))
      return "unsupported";
    const result = applyFillToText(
      draft.text,
      draft.charFills,
      draft.fill,
      change.value,
      edit.range,
    );
    const sameFills =
      (result.charFills === null && !Array.isArray(draft.charFills)) ||
      (Array.isArray(result.charFills) &&
        Array.isArray(draft.charFills) &&
        result.charFills.length === draft.charFills.length &&
        result.charFills.every((v, i) => v === draft.charFills![i]));
    if (draft.textGradient || colorKey(result.fill) !== colorKey(draft.fill) || !sameFills) {
      next = { ...draft, textGradient: undefined, fill: result.fill, charFills: result.charFills };
    }
  } else {
    if (
      change.target === "stroke-color" &&
      change.value !== null &&
      !isValidHexColor(change.value)
    ) {
      return "unsupported";
    }
    if (
      change.target === "stroke-width" &&
      !(Number.isFinite(change.value) && change.value > 0)
    ) {
      return "unsupported";
    }
    const stroke = nextStroke(draft.stroke, { ids: [...ids], ...change });
    if (stroke !== undefined) next = { ...draft, stroke };
  }

  if (next === draft) return "noop";
  session.textEdit.update(next);
  return "applied";
}

function colorKey(value: string | null): string | null {
  if (value === null) return null;
  return isValidHexColor(value) ? normalizeHexColor(value) : value;
}

/**
 * Shared color of the selected items for the palette marker.
 * - undefined: nothing selected / not applicable
 * - "mixed": selected items differ
 * - null: all have no color
 * - string: the common color (as stored on the first item)
 */
export function getSharedColor(
  items: readonly SketchItem[],
  ids: readonly string[],
  read: (item: SketchItem) => string | null | undefined,
): string | null | "mixed" | undefined {
  ids = getAppearanceTargetIds(items, ids);
  if (ids.length === 0) return undefined;
  const byId = new Map(items.map((item) => [item.id, item] as const));

  let first: string | null | undefined;
  let firstKey: string | null | undefined;

  for (const [index, id] of ids.entries()) {
    const item = byId.get(id);
    if (!item) return undefined;
    const value = read(item);
    if (value === undefined) return undefined;
    if (index === 0) {
      first = value;
      firstKey = colorKey(value);
    } else if (colorKey(value) !== firstKey) {
      return "mixed";
    }
  }

  return first;
}

export const readFill = (item: SketchItem) =>
  isAppearanceEditable(item)
    ? item.fill
    : item.type === "svg" && item.importedAppearance
      ? item.importedAppearance.paintMode === "mixed"
        ? "mixed"
        : item.importedAppearance.fill
      : undefined;

export const readStrokeColor = (item: SketchItem) =>
  isAppearanceEditable(item)
    ? (item.stroke?.color ?? null)
    : item.type === "svg" && item.importedAppearance
      ? (item.importedAppearance.stroke?.color ?? null)
      : undefined;

export async function applyImportedSvgAppearance(
  session: SketchSession,
  ids: readonly string[],
  change: AppearanceTarget,
): Promise<AppearanceResult> {
  ids = paintTargetIds(
    session.documentStore.getState().getDocument().items,
    ids,
    change,
  );
  if (!ids.length) return "empty";

  if (
    (change.target === "fill" || change.target === "stroke-color") &&
    change.value !== null &&
    !isValidHexColor(change.value)
  ) {
    return "unsupported";
  }

  if (
    change.target === "stroke-width" &&
    !(Number.isFinite(change.value) && change.value > 0)
  ) {
    return "unsupported";
  }

  const document = session.documentStore.getState().getDocument();

  const items = ids.map((id) => document.items.find((item) => item.id === id));

  const updates: SketchItem[] = [];
  const normalIds: string[] = [];

  for (const item of items) {
    if (!item || !item.visible) return "unsupported";

    if (isAppearanceEditable(item)) {
      normalIds.push(item.id);
      continue;
    }

    if (item.type !== "svg") return "unsupported";

    const appearance = item.importedAppearance;

    if (!appearance) return "unsupported";

    if (change.target === "stroke-position") {
      if (appearance.stroke && item.importedStrokePosition !== change.value) {
        const aligned = (stroke: typeof appearance.stroke) =>
          stroke && { ...stroke, position: change.value };
        updates.push({
          ...item,
          importedStrokePosition: change.value,
          importedAppearance: {
            ...appearance,
            stroke: aligned(appearance.stroke),
            parts: appearance.parts?.map(part => ({ ...part, stroke: aligned(part.stroke) })),
          },
        });
      }
      continue;
    }

    if (change.target === "fill") {
      updates.push(
        await paintImportedSvgAppearance(
          item,
          {
            fill: change.value,
            stroke: appearance.stroke,
          },
          change.target,
        ),
      );

      continue;
    }

    const payload = { ids: [item.id], ...change };
    let stroke = nextStroke(appearance.stroke, payload);
    // The first path can already match the request while another path differs.
    if (stroke === undefined && appearance.parts) {
      for (const part of appearance.parts) {
        if (!part.stroke) continue;
        stroke = nextStroke(part.stroke, payload);
        if (stroke !== undefined) break;
        if (part.strokeRef && change.target === "stroke-color" && change.value) {
          stroke = { ...part.stroke, color: change.value };
          break;
        }
      }
    }

    if (stroke === undefined) continue;

    updates.push(
      await paintImportedSvgAppearance(
        item,
        {
          fill: appearance.fill,
          stroke,
        },
        change.target,
      ),
    );
  }

  if (
    session.documentStore.getState().getDocument() !== document ||
    session.textEdit.getSnapshot()
  ) {
    return "noop";
  }

  if (normalIds.length) {
    const result = registry.buildChange(
      "set-item-appearance",
      {
        document,
        selectedIds: session.editorStore.getState().selectedIds,
      },
      {
        ids: normalIds,
        ...change,
      },
    );

    updates.push(...(result?.update ?? []));
  }

  if (!updates.length) return "noop";

  session.documentStore
    .getState()
    .applyChange({ update: updates }, "ظاهر اشکال تغییر کرد");

  return "applied";
}

export function applyImportedSvgFill(
  session: SketchSession,
  ids: readonly string[],
  fill: string | null,
): Promise<AppearanceResult> {
  return applyImportedSvgAppearance(session, ids, {
    target: "fill",
    value: fill,
  });
}
