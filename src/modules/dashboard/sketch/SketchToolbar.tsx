"use client";
import SketchShapeTools from "./components/SketchShapeTools";
import SketchArrange from "./components/SketchArrange";
import type { PredefinedShapeId } from "./tools/predefinedShapes";
import type { ArrangeMode } from "./operations/arrange-selection/definition";
import styles from "./SketchResponsiveControls.module.css";
import { memo, useSyncExternalStore } from "react";
import { ungroupSelectionOperation } from "./operations/ungroup-selection/definition";
import { GROUP_CREATION_ENABLED } from "./operations/group-selection/definition";
import type { SketchSession } from "./application/editor/SketchSession";
import SketchSelectionProperties from "./SketchSelectionProperties";
import SketchCanvasToolbar, { type CanvasToolId } from "./workspace/canvas/chrome/SketchCanvasToolbar";
import type { DisplayUnit } from "@/modules/dashboard/sketch/domain/documents";

import { IconUndoLeft, IconUndoRight } from "icons";

import Button from "st/components/Button";
import PlanLockCapture from "@/modules/dashboard/subscription/PlanLockCapture";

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
  onArrange: (mode: ArrangeMode) => void;
  session: SketchSession;
  onGroup: (ungroup: boolean, all?: boolean) => void;
  canUndo: boolean;
  canRedo: boolean;
  handleUndo: () => void;
  handleRedo: () => void;
  activeToolId?: string;
  onToolChange: (toolId: SketchToolbarToolId | CanvasToolId | "ruler") => void;
  pageOrientation: "landscape" | "portrait";
  onPageOrientationChange: (orientation: "landscape" | "portrait") => void;
  displayUnit: DisplayUnit;
  onUnitChange: (unit: DisplayUnit) => void;
  measureActive: boolean;
  onToggleMeasure: () => void;
  readOnly?: boolean;
}

const SketchToolbar = ({
  multiSelect,
  onToggleMultiSelect,
  onArrange,
  session,
  onGroup,
  canUndo,
  canRedo,
  handleUndo,
  handleRedo,
  activeToolId = "select",
  onToolChange,
  pageOrientation,
  onPageOrientationChange,
  displayUnit,
  onUnitChange,
  measureActive,
  onToggleMeasure,
  readOnly = false,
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
      className={`${styles.toolbar} border-border-subtle bg-surface-default items-center border`}
    >
      <div
        className={styles.toolsPanel}
        role="group"
        aria-label="ابزارهای طراحی"
      >
        <div className={styles.toolsStrip}>
          <div
            className={`${styles.drawTools} gap-8x flex flex-row items-center`}
          >
            <SketchShapeTools
              activeToolId={activeToolId}
              onToolChange={onToolChange}
              readOnly={readOnly}
            />
          </div>

          <div className={styles.canvasTools}>
            <SketchCanvasToolbar
              embedded
              activeToolId={activeToolId}
              pageOrientation={pageOrientation}
              onPageOrientationChange={onPageOrientationChange}
              displayUnit={displayUnit}
              onUnitChange={onUnitChange}
              measureActive={measureActive}
              onToggleMeasure={onToggleMeasure}
              onToolChange={onToolChange}
              readOnly={readOnly}
            />
          </div>

          <div className={styles.toolbarEnd}>
            <PlanLockCapture locked={readOnly} feature="design">
              <SketchArrange session={session} onArrange={onArrange} />
            </PlanLockCapture>
            <div className={styles.mobileSelectionActions}>
              <Button
                size="sm"
                color={multiSelect ? "primary" : "ghost"}
                variant="outlined"
                className="shadow-sm"
                aria-pressed={multiSelect}
                onPress={() => {
                  onToggleMultiSelect();
                }}
              >
                {multiSelect ? "پایان انتخاب چندتایی" : "انتخاب چندتایی"}
              </Button>
              <Button
                size="sm"
                color="ghost"
                variant="outlined"
                className="shadow-sm"
                planLocked={readOnly}
                planFeature="design"
                isDisabled={!readOnly && (!GROUP_CREATION_ENABLED || selectionCount < 2)}
                onPress={() => {
                  onGroup(false);
                }}
              >
                گروه‌بندی
              </Button>
              <Button
                size="sm"
                color="ghost"
                variant="outlined"
                className="shadow-sm"
                planLocked={readOnly}
                planFeature="design"
                isDisabled={!readOnly && !canUngroup}
                onPress={() => {
                  onGroup(true);
                }}
              >
                باز کردن گروه
              </Button>
              <Button
                size="sm"
                color="ghost"
                variant="outlined"
                className="shadow-sm"
                planLocked={readOnly}
                planFeature="design"
                isDisabled={!readOnly && !canUngroup}
                onPress={() => onGroup(true, true)}
              >
                باز کردن همهٔ گروه‌ها
              </Button>
            </div>
            <div
              className={`${styles.history} gap-8x flex shrink-0 flex-row items-center`}
            >
              <Button
                color="ghost"
                variant="outlined"
                className="shadow-sm"
                icon={<IconUndoRight width={24} height={24} />}
                iconOnly
                onPress={handleRedo}
                planLocked={readOnly}
                planFeature="design"
                isDisabled={!readOnly && !canRedo}
              />
              <Button
                color="ghost"
                variant="outlined"
                className="shadow-sm"
                icon={<IconUndoLeft width={24} height={24} />}
                iconOnly
                onPress={handleUndo}
                planLocked={readOnly}
                planFeature="design"
                isDisabled={!readOnly && !canUndo}
              />
            </div>
          </div>
          <div
            className={styles.selectionProperties}
            data-has-selection={selectionCount > 0}
          >
            <PlanLockCapture locked={readOnly} feature="design">
              <SketchSelectionProperties session={session} />
            </PlanLockCapture>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(SketchToolbar);
