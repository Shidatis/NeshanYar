"use client";
import { useSyncExternalStore } from "react";
import ActionMenu from "st/components/ActionMenu";
import Button from "st/components/Button";
import type { SketchSession } from "../application/editor/SketchSession";
import {
  arrangeCommands,
  arrangeSelectionOperation,
  type ArrangeMode,
} from "../operations/arrange-selection/definition";

export function useArrangeItems(
  session: SketchSession,
  onArrange: (mode: ArrangeMode) => void,
) {
  const document = useSyncExternalStore(
    session.documentStore.subscribe,
    () => session.documentStore.getState().getDocument(),
    () => session.documentStore.getState().getDocument(),
  );
  const editor = useSyncExternalStore(
    session.editorStore.subscribe,
    session.editorStore.getState,
    session.editorStore.getState,
  );
  const draft = useSyncExternalStore(
    session.textEdit.subscribe,
    session.textEdit.getSnapshot,
    session.textEdit.getSnapshot,
  );
  return arrangeCommands.map((command) => ({
    ...command,
    isDisabled:
      !!draft ||
      !arrangeSelectionOperation.canExecute(
        { document, selectedIds: editor.selectedIds },
        command.id,
      ),
    onAction: () => onArrange(command.id),
  }));
}

export default function SketchArrange({
  session,
  onArrange,
}: {
  session: SketchSession;
  onArrange: (mode: ArrangeMode) => void;
}) {
  const items = useArrangeItems(session, onArrange);
  return (
    <ActionMenu
      ariaLabel="ترتیب قرارگیری"
      items={items}
      trigger={
        <Button color="ghost" variant="outlined" className="shadow-sm" aria-label="ترتیب قرارگیری">
          ترتیب
        </Button>
      }
    />
  );
}
