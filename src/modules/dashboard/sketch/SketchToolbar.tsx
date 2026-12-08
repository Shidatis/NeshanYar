"use client";
import SketchShapeTools from "./components/SketchShapeTools";
import SketchArrange from "./components/SketchArrange";
import type { PredefinedShapeId } from "./tools/predefinedShapes";
import type { ArrangeMode } from "./operations/arrange-selection/definition";
import styles from "./SketchResponsiveControls.module.css";
import { memo, useSyncExternalStore } from "react";
import { ungroupSelectionOperation } from "./operations/ungroup-selection/definition";
import type { Alignment } from "./operations/align-selection/definition";
import type { SketchSession } from "./application/editor/SketchSession";
import SketchSelectionProperties from "./SketchSelectionProperties";

import {
  IconUndoLeft,
  IconUndoRight,
} from "icons";

import Button from "st/components/Button";

export type SketchToolbarToolId =
  | PredefinedShapeId
  | "select"
  | "text"
  | "rectangle"
  | "circle"
  | "ellipse"
  | "triangle"
  | "pentagon"
  | "star";

interface SketchToolbarProps {
  multiSelect: boolean;
  onToggleMultiSelect: () => void;
  onPageSetup: () => void;
  onArrange: (mode: ArrangeMode) => void;
  onOpenSvg: () => void;
  onImportSvg: () => void;
  session: SketchSession;
  onAlign: (mode: Alignment) => void;
  onGroup: (ungroup: boolean) => void;
  canUndo: boolean;
  canRedo: boolean;
  handleUndo: () => void;
  handleRedo: () => void;
  activeToolId?: string;
  onToolChange: (toolId: SketchToolbarToolId) => void;
}

const SketchToolbar = ({
  multiSelect,
  onToggleMultiSelect,
  onPageSetup,
  onArrange,
  onOpenSvg,
  onImportSvg,
  session,
  onAlign,
  onGroup,
  canUndo,
  canRedo,
  handleUndo,
  handleRedo,
  activeToolId = "select",
  onToolChange,
}: SketchToolbarProps) => {
  const selectionCount = useSyncExternalStore(
    session.editorStore.subscribe,
    () => session.editorStore.getState().selectedIds.length,
    () => 0,
  );
  const canUngroup = useSyncExternalStore(
    (listener) => {
      const stopDocument = session.documentStore.subscribe(listener);
      const stopSelection = session.editorStore.subscribe(listener);
      return () => {
        stopDocument();
        stopSelection();
      };
    },
    () =>
      ungroupSelectionOperation.canExecute({
        document: session.documentStore.getState().getDocument(),
        selectedIds: session.editorStore.getState().selectedIds,
      }),
    () => false,
  );

  return (
    <div
      className={`${styles.toolbar} p-16x gap-16x border-border-subtle bg-surface-defaultWhite flex items-center border`}
    >
      <div
        className={styles.toolsPanel}
        role="group"
        aria-label="ابزارهای طراحی"
      >
        <div
          className={`${styles.tools} gap-8x flex w-full flex-row items-center`}
        >
          <SketchShapeTools activeToolId={activeToolId} onToolChange={onToolChange} />
        </div>

        <div className="gap-8x flex shrink-0 items-center">
          <Button className={styles.pageSetupAction} size="lg" color="ghost" onPress={onPageSetup}>
            ابعاد زمینه
          </Button>
          <SketchArrange session={session} onArrange={onArrange} />
        </div>

        <div className={styles.mobileFileActions}>
          <Button
            size="lg"
            color="ghost"
            onPress={() => {
              onOpenSvg();
            }}
          >
            باز کردن فایل SVG
          </Button>
          <Button
            size="lg"
            color="ghost"
            onPress={() => {
              onImportSvg();
            }}
          >
            افزودن فایل SVG
          </Button>
        </div>

        <div className={styles.mobileSelectionActions}>
          <Button
            color={multiSelect ? "primary" : "ghost"}
            aria-pressed={multiSelect}
            onPress={() => {
              onToggleMultiSelect();
            }}
          >
            {multiSelect ? "پایان انتخاب چندتایی" : "انتخاب چندتایی"}
          </Button>
          <Button
            color="ghost"
            isDisabled={selectionCount < 2}
            onPress={() => {
              onGroup(false);
            }}
          >
            گروه‌بندی
          </Button>
          <Button
            color="ghost"
            isDisabled={!canUngroup}
            onPress={() => {
              onGroup(true);
            }}
          >
            باز کردن گروه
          </Button>
        </div>

        <div
          className={styles.selectionProperties}
          data-has-selection={selectionCount > 0}
        >
          <SketchSelectionProperties session={session} />
        </div>

        <div
          className={`${styles.history} gap-16x flex shrink-0 flex-row flex-wrap items-center`}
        >
          <div className="gap-8x flex flex-row items-center">
            <Button
              color="ghost"
              // size="lg"
              icon={<IconUndoRight width={24} height={24} />}
              iconOnly
              onPress={handleRedo}
              isDisabled={!canRedo}
            />
            {/* بازانجام
            </Button> */}

            <Button
              color="ghost"
              // size="lg"
              icon={<IconUndoLeft width={24} height={24} />}
              iconOnly
              onPress={handleUndo}
              isDisabled={!canUndo}
            />
            {/* بازگردانی
            </Button> */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(SketchToolbar);
