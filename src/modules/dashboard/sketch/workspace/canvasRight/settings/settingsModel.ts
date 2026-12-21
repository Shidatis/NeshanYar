import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import type {
  SketchDocument,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";

// Same module-level registry pattern as interactions and Layers.
const registry = createSketchOperationRegistry();

/**
 * The single item the Settings form edits:
 * exactly one selected id, still in the document, not hidden.
 * Otherwise undefined (empty / multi / deleted / hidden).
 */
export function getSettingsItem(
  document: SketchDocument,
  selectedIds: readonly string[],
): SketchItem | undefined {
  if (selectedIds.length !== 1) return undefined;

  const item = document.items.find((item) => item.id === selectedIds[0]);

  if (!item || item.visible === false) return undefined;

  return item;
}

/**
 * Commits a name for the given (captured) item id through the
 * registered "set-item-name" operation. One history entry per real
 * change; no-op / deleted item => no change. Selection untouched.
 */
export function commitItemName(
  session: SketchSession,
  itemId: string,
  name: string,
): boolean {
  const document = session.documentStore.getState().getDocument();

  const change = registry.buildChange(
    "set-item-name",
    { document, selectedIds: session.editorStore.getState().selectedIds },
    { id: itemId, name },
  );

  if (!change) return false;

  session.documentStore
    .getState()
    .applyChange(change, "نام لایه تغییر کرد");
  return true;
}

export type NameDraftController = {
  readonly itemId: string;
  /** Current draft, or null when not editing. */
  getDraft(): string | null;
  change(value: string): void;
  /** Commits once; later commit/blur calls are no-ops. */
  commit(): boolean;
  /** Discards the draft; a following blur does not commit. */
  cancel(): void;
};

/**
 * Draft lifecycle for the layer-name input.
 *
 * - Typing only updates the draft (no history per character).
 * - Enter or Blur commits once to the id captured at creation.
 * - Escape cancels; the blur that follows is a no-op.
 * - A controller is bound to one item id, so a draft can never be
 *   committed to a different item.
 */
export function createNameDraftController(
  itemId: string,
  commit: (itemId: string, name: string) => void,
): NameDraftController {
  let draft: string | null = null;

  return {
    itemId,
    getDraft: () => draft,
    change(value) {
      draft = value;
    },
    commit() {
      if (draft === null) return false;
      const value = draft;
      draft = null;
      commit(itemId, value);
      return true;
    },
    cancel() {
      draft = null;
    },
  };
}
