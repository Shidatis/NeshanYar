"use client";
import { useSyncExternalStore } from "react";
import ActionMenu, { type ActionMenuItem } from "st/components/ActionMenu";
import Button from "st/components/Button";
import { groupSelectionOperation } from "../operations/group-selection/definition";
import { ungroupSelectionOperation } from "../operations/ungroup-selection/definition";
import type { SketchSession } from "../application/editor/SketchSession";
import {
  alignmentCommands,
  alignSelectionOperation,
  type Alignment,
} from "../operations/align-selection/definition";

export default function SketchAlignment({
  session,
  onAlign,
  onGroup,
  compact = false,
}: {
  session: SketchSession;
  compact?: boolean;
  onGroup: (ungroup: boolean, all?: boolean) => void;
  onAlign: (mode: Alignment) => void;
}) {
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
  const context = { document, selectedIds: editor.selectedIds };
  const alignmentItems: ActionMenuItem[] = alignmentCommands.map((command) => ({
    id: command.id,
    label: command.label,
    isDisabled:
      !!draft || !alignSelectionOperation.canExecute(context, command.id),
    onAction: () => onAlign(command.id),
  }));
  const layoutItems: ActionMenuItem[] = [
    ...alignmentItems,
    {
      id: "group",
      label: "گروه‌بندی",
      isDisabled:
        !!draft ||
        !groupSelectionOperation.canExecute(context, {
          groupId: "__group_availability__",
        }),
      onAction: () => onGroup(false),
    },
    {
      id: "ungroup",
      label: "لغو گروه",
      isDisabled: !!draft || !ungroupSelectionOperation.canExecute(context),
      onAction: () => onGroup(true),
    },
    {
      id: "ungroup-all",
      label: "باز کردن همهٔ گروه‌ها",
      isDisabled:
        !!draft ||
        !ungroupSelectionOperation.canExecute(context, { all: true }),
      onAction: () => onGroup(true, true),
    },
  ];
  const displayItems: ActionMenuItem[] = [
    {
      id: "guides",
      label: `راهنمای تراز: ${editor.alignmentGuidesEnabled ? "روشن" : "خاموش"}`,
      onAction: () => {
        const current = session.editorStore.getState();
        current.setAlignmentGuidesEnabled(!current.alignmentGuidesEnabled);
      },
    },
    {
      id: "snap",
      label: `چسبیدن به اشیا: ${editor.objectSnapEnabled ? "روشن" : "خاموش"}`,
      onAction: () => {
        const current = session.editorStore.getState();
        current.setObjectSnapEnabled(!current.objectSnapEnabled);
      },
    },
  ];
  if (compact) {
    return (
      <ActionMenu
        ariaLabel="تراز اشیا"
        items={alignmentItems}
        placement="top"
        className="max-h-[min(60dvh,420px)]"
        trigger={
          <Button
            color="ghost"
            variant="outlined"
            className="shadow-sm"
            size="sm"
          >
            تراز
          </Button>
        }
      />
    );
  }
  return (
    <div className="gap-8x flex shrink-0 items-center">
      <ActionMenu
        ariaLabel="چیدمان"
        items={layoutItems}
        className="max-h-[min(70dvh,480px)]"
        trigger={
          <Button
            color="ghost"
            variant="outlined"
            className="shadow-sm"
            size="sm"
          >
            چیدمان
          </Button>
        }
      />
      <ActionMenu
        ariaLabel="تنظیمات نمایش"
        items={displayItems}
        trigger={
          <Button
            color="ghost"
            variant="outlined"
            className="shadow-sm"
            size="sm"
          >
            تنظیمات نمایش
          </Button>
        }
      />
    </div>
  );
}
