"use client";
import { memo } from "react";
import SketchCollapsiblePanel from "@/modules/dashboard/sketch/workspace/SketchCollapsiblePanel";
import { useSyncExternalStore } from "react";
import Button from "st/components/Button";
import { IconRefresh } from "icons";
import DesignTab from "./tabs/DesignTab";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import { getSettingsItem } from "./settingsModel";
import type { SketchDocument } from "@/modules/dashboard/sketch/domain/documents";
import {
  canResetSelectedAppearance,
  resetSelectedAppearance,
} from "./selectionActions";

type Props = {
  session: SketchSession;
  /**
   * Stage E-40-F: the workspace's render-only gesture preview (move /
   * resize / rotate), so a proportional text resize shows its live font
   * size in the panel. Never written anywhere; null = committed document.
   */
  previewDocument?: SketchDocument | null;
  onCommitText?: () => void;
  onActionComplete?: () => void;
};

const noopSubscribe = () => () => {};

const SketchSettings = ({
  session,
  previewDocument = null,
  onCommitText,
  onActionComplete,
}: Props) => {
  // Same subscription pattern as SketchWorkspace / SketchLayers.
  // Snapshots are stable references owned by the stores.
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

  // Stage 40-D: the text being edited (new or existing) is the settings
  // item; its changes go to the edit session and commit with it.
  const textEdit = useSyncExternalStore(
    session.textEdit?.subscribe ?? noopSubscribe,
    () => session.textEdit?.getSnapshot() ?? null,
    () => null,
  );

  const selectedItem = textEdit
    ? textEdit.draft
    : getSettingsItem(previewDocument ?? document, selectedIds);
  const selectedIdSet = new Set(selectedIds);

  const selectedItems = (previewDocument ?? document).items.filter((item) =>
    selectedIdSet.has(item.id),
  );
  const displayUnit = document.displayUnit;
  const canReset =
    !textEdit && !previewDocument && canResetSelectedAppearance(session);

  return (
    <SketchCollapsiblePanel
      title="تنظیمات"
      width={328}
      headerExtra={
        <Button
          color="ghost"
          variant="outlined"
          className="shadow-sm"
          iconOnly
          icon={<IconRefresh width={20} height={20} />}
          size="sm"
          aria-label="بازنشانی ظاهر"
          isDisabled={!canReset}
          onClick={() => {
            if (canReset && resetSelectedAppearance(session)) {
              onActionComplete?.();
            }
          }}
        />
      }
    >
      <div className="min-h-0 flex-1 scrollbar-none overflow-y-auto">
        <DesignTab
          session={session}
          selectedItem={selectedItem}
          selectedItems={selectedItems}
          selectionCount={selectedIds.length}
          displayUnit={displayUnit}
          onCommitText={onCommitText}
          onActionComplete={onActionComplete}
        />
      </div>
    </SketchCollapsiblePanel>
  );
};

export default memo(SketchSettings);
