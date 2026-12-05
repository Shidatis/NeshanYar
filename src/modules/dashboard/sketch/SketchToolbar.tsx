"use client";
import styles from "./SketchResponsiveControls.module.css";
import { memo, useId, useState, useSyncExternalStore } from "react";
import SketchAlignment from "./components/SketchAlignment";
import type { Alignment } from "./operations/align-selection/definition";
import type { SketchSession } from "./application/editor/SketchSession";
import SketchSelectionProperties from "./SketchSelectionProperties";

import {
  IconAltArrowDown,
  IconAltArrowUp,
  IconDownload,
  IconEllipse,
  IconEllipsePill,
  IconPolygon,
  IconRectangle,
  IconStar,
  IconText,
  IconTriangle,
  IconUndoLeft,
  IconUndoRight,
} from "icons";

import Button from "st/components/Button";

export type SketchToolbarToolId =
  | "select"
  | "text"
  | "rectangle"
  | "circle"
  | "ellipse"
  | "triangle"
  | "pentagon"
  | "star";

interface SketchToolbarProps {
  onExport: () => void;
  canExport: boolean;
  isCompleting?: boolean;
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
  onExport,
  canExport,
  isCompleting = false,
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
  const [toolsOpen, setToolsOpen] = useState(false);
  const toolsPanelId = useId();
  const selectTool = (toolId: SketchToolbarToolId) => {
    onToolChange(toolId);
    setToolsOpen(false);
  };
  const hasSelection = useSyncExternalStore(
    session.editorStore.subscribe,
    () => session.editorStore.getState().selectedIds.length > 0,
    () => false,
  );
  const toolColor = (id: SketchToolbarToolId) =>
    activeToolId === id ? ("primary" as const) : ("ghost" as const);

  return (
    <div
      className={`${styles.toolbar} p-16x gap-16x border-border-subtle bg-surface-defaultWhite flex items-center border`}
    >
      <Button
        className={styles.exportButton}
        size="lg"
        iconLeft={<IconDownload width={24} height={24} />}
        onPress={onExport}
        isDisabled={!canExport || isCompleting}
      >
        {isCompleting ? "در حال ارسال طرح…" : "خروجی گرفتن"}
      </Button>
      <Button
        className={styles.toolsToggle}
        color="ghost"
        size="lg"
        aria-expanded={toolsOpen}
        aria-controls={toolsPanelId}
        onPress={() => setToolsOpen((open) => !open)}
        iconLeft={
          toolsOpen ? (
            <IconAltArrowUp width={20} height={20} />
          ) : (
            <IconAltArrowDown width={20} height={20} />
          )
        }
      >
        ابزارهای طراحی
      </Button>
      <div
        id={toolsPanelId}
        className={styles.toolsPanel}
        data-open={toolsOpen}
      >
        <div
          className={`${styles.tools} gap-8x flex w-full flex-row items-center`}
        >
          <Button
            className={styles.toolButton}
            data-tool-id="text"
            aria-label="متن"

            color={toolColor("text")}
            size="lg"
            iconRight={<IconText width={24} height={24} />}
            onPress={() => selectTool("text")}
            aria-pressed={activeToolId === "text"}
            data-active-tool={activeToolId === "text" ? "true" : undefined}
          >
            <span className={styles.toolLabel}>متن</span>
          </Button>

          <Button
            className={styles.toolButton}
            data-tool-id="rectangle"
            aria-label="مستطیل"

            color={toolColor("rectangle")}
            size="lg"
            iconRight={<IconRectangle width={24} height={24} />}
            onPress={() => selectTool("rectangle")}
            aria-pressed={activeToolId === "rectangle"}
            data-active-tool={activeToolId === "rectangle" ? "true" : undefined}
          >
            <span className={styles.toolLabel}>مستطیل</span>
          </Button>

          <Button
            className={styles.toolButton}
            data-tool-id="circle"
            aria-label="دایره"

            color={toolColor("circle")}
            size="lg"
            iconRight={<IconEllipse width={24} height={24} />}
            onPress={() => selectTool("circle")}
            aria-pressed={activeToolId === "circle"}
            data-active-tool={activeToolId === "circle" ? "true" : undefined}
          >
            <span className={styles.toolLabel}>دایره</span>
          </Button>

          <Button
            className={styles.toolButton}
            data-tool-id="ellipse"
            aria-label="بیضی"

            color={toolColor("ellipse")}
            size="lg"
            iconLeft={<IconEllipsePill width={24} height={24} />}
            onPress={() => selectTool("ellipse")}
            aria-pressed={activeToolId === "ellipse"}
            data-active-tool={activeToolId === "ellipse" ? "true" : undefined}
          >
            <span className={styles.toolLabel}>بیضی</span>
          </Button>

          <Button
            className={styles.toolButton}
            data-tool-id="triangle"
            aria-label="مثلث"

            color={toolColor("triangle")}
            size="lg"
            iconRight={<IconTriangle width={24} height={24} />}
            onPress={() => selectTool("triangle")}
            aria-pressed={activeToolId === "triangle"}
            data-active-tool={activeToolId === "triangle" ? "true" : undefined}
          >
            <span className={styles.toolLabel}>مثلث</span>
          </Button>

          <Button
            className={styles.toolButton}
            data-tool-id="pentagon"
            aria-label="5ضلعی"

            color={toolColor("pentagon")}
            size="lg"
            iconRight={<IconPolygon width={24} height={24} />}
            onPress={() => selectTool("pentagon")}
            aria-pressed={activeToolId === "pentagon"}
            data-active-tool={activeToolId === "pentagon" ? "true" : undefined}
          >
            <span className={styles.toolLabel}>5ضلعی</span>
          </Button>

          <Button
            className={styles.toolButton}
            data-tool-id="star"
            aria-label="ستاره"

            color={toolColor("star")}
            size="lg"
            iconRight={<IconStar width={24} height={24} />}
            onPress={() => selectTool("star")}
            aria-pressed={activeToolId === "star"}
            data-active-tool={activeToolId === "star" ? "true" : undefined}
          >
            <span className={styles.toolLabel}>ستاره</span>
          </Button>
        </div>

        <div
          className={styles.selectionProperties}
          data-has-selection={hasSelection}
        >
          <SketchSelectionProperties session={session} />
        </div>

        <div
          className={`${styles.history} gap-16x flex shrink-0 flex-row flex-wrap items-center`}
        >
          <div className="gap-8x flex flex-row items-center">
            <Button
              color="ghost"
              size="lg"
              iconRight={<IconUndoRight width={24} height={24} />}
              onPress={handleRedo}
              isDisabled={!canRedo}
            >
              بازانجام
            </Button>

            <Button
              color="ghost"
              size="lg"
              iconLeft={<IconUndoLeft width={24} height={24} />}
              onPress={handleUndo}
              isDisabled={!canUndo}
            >
              بازگردانی
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(SketchToolbar);
