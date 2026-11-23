"use client";
import { memo } from "react";
import { useSyncExternalStore } from "react";
import Button from "st/components/Button";
import { IconRefresh } from "icons";
import DesignTab from "./tabs/DesignTab";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import { getSettingsItem } from "./settingsModel";
import type { SketchDocument } from "@/modules/dashboard/sketch/domain/documents";

type Props = {
  session: SketchSession;
  /**
   * Stage E-40-F: the workspace's render-only gesture preview (move /
   * resize / rotate), so a proportional text resize shows its live font
   * size in the panel. Never written anywhere; null = committed document.
   */
  previewDocument?: SketchDocument | null;
};

const noopSubscribe = () => () => {};

const SketchSettings = ({ session, previewDocument = null }: Props) => {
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

  const displayUnit = document.displayUnit;

  return (
    <aside
      dir="rtl"
      className="bg-surface-defaultWhite border-border-subtle flex h-full min-h-0 w-[328px] shrink-0 flex-col overflow-hidden border-l"
    >
      <div className="gap-16x bg-surface-inverse p-16x flex items-center justify-between border-b">
        <h6 className="heading-b6 text-font-inverse">تنظیمات</h6>
        {/* Reset has no defined baseline in the new model yet: disabled. */}
        <Button
          color="ghost"
          iconOnly
          icon={<IconRefresh width={20} height={20} />}
          size="sm"
          aria-label="بازنشانی (فعلاً در دسترس نیست)"
          isDisabled
        />
      </div>
      <div className="scrollbar-none overflow-y-auto">
        <DesignTab
          session={session}
          selectedItem={selectedItem}
          selectionCount={selectedIds.length}
          displayUnit={displayUnit}
        />
      </div>
    </aside>
  );
};

export default memo(SketchSettings);
