"use client";

import { SKETCH_UNITS } from "@/constants/constants";
import {
  IconCursor,
  IconFolderOpen,
  IconHandShake,
  IconImport,
  IconRuler,
} from "icons";
import Combobox from "st/components/Form/Combobox/Combobox";
import RTabs from "st/components/Tab/RTabs";
import { Tab, TabList, Tabs } from "st/components/Tab/Tab";
import { useSketchStore } from "../../../store/Sketch.store";
import { SketchUnit } from "../../../store/Sketch.types";

const toolbarTabs = [
  {
    id: "select",
    label: "انتخاب",
    icon: <IconCursor />,
    render: <></>,
  },
  {
    id: "hand",
    label: "دست",
    icon: <IconHandShake color="" />,
    render: <></>,
  },
  {
    id: "ruler",
    label: "خط‌کش",
    icon: <IconRuler />,
    render: <></>,
  },
  {
    id: "svg",
    label: "svg",
    icon: <IconImport />,
    render: <></>,
  },
  {
    id: "open",
    label: "بازکردن",
    icon: <IconFolderOpen />,
    render: <></>,
  },
];
const paperTabs = [
  {
    id: "landscape",
    label: "طولی",
    render: <></>,
  },
  {
    id: "portrait",
    label: "عرضی",
    render: <></>,
  },
];

interface SketchCanvasToolbarProps {
  activeToolId?: string;
  onToolChange?: (toolId: string) => void;
}

/**
 * Which interaction tab (if any) should appear selected.
 * Draw/text tools → null (no Select/Hand selected). Driven solely by Editor activeToolId.
 */
export function resolveCanvasInteractionTabValue(
  activeToolId: string,
): string | null {
  return activeToolId === "select" || activeToolId === "hand"
    ? activeToolId
    : null;
}

/**
 * React Aria Tabs omit empty selection (disallowEmptySelection removed from
 * TabListProps). Hidden idle tab key keeps Select/Hand visually off during draw.
 */
export const CANVAS_INTERACTION_IDLE_TAB_ID = "_idle";

export function resolveCanvasInteractionSelectedKey(
  activeToolId: string,
): string {
  return (
    resolveCanvasInteractionTabValue(activeToolId) ??
    CANVAS_INTERACTION_IDLE_TAB_ID
  );
}

/** Only select/hand change the Editor tool; command tabs are ignored. */
export function shouldApplyCanvasToolbarToolChange(input: {
  selectedKey: string;
}): boolean {
  return input.selectedKey === "select" || input.selectedKey === "hand";
}

/**
 * Fail-before / pass-after model of the Stage 40 forced revert.
 * Before (RTabs onSelectChange): Aria empty-selection echo forwarded "select"
 * while a draw tool was active → activeToolId snapped back to select.
 * After (plain Tab onPress only): selection echoes do not call setActiveTool;
 * only Tab onPress does — so applySpuriousSelect=false keeps the draw tool.
 */
export function wouldSpuriousSelectRevertDrawTool(input: {
  activeToolId: string;
  forwardedKey: string;
  /** true = old RTabs onSelectChange path; false = plain Tab onPress-only path */
  applySpuriousSelect: boolean;
}): boolean {
  const isDraw =
    input.activeToolId !== "select" && input.activeToolId !== "hand";
  return (
    isDraw &&
    input.forwardedKey === "select" &&
    input.applySpuriousSelect === true
  );
}

const SketchCanvasToolbar = ({
  activeToolId = "select",
  onToolChange,
}: SketchCanvasToolbarProps) => {
  const unit = useSketchStore((state) => state.unit);
  const setUnit = useSketchStore((state) => state.setUnit);

  return (
    <div className="gap-16x px-16x py-16x bg-surface-default sticky top-0 z-10 flex w-full flex-row items-center  justify-center">
      {/*
        Component used: Tab + TabList + Tabs from structure/components/Tab/Tab.tsx
        (plain/bare exports — not RTabs). Selection chrome follows editorStore
        activeToolId via selectedKey; tool changes only through Tab onPress so
        Aria selection reconciliation cannot reset the draw tool.
      */}
      <Tabs
        selectedKey={resolveCanvasInteractionSelectedKey(activeToolId)}
        className="overflow-hidden"
      >
        <TabList
          aria-label="canvas-interaction-tools"
          className="flex flex-row items-center gap-8x p-8x rounded-12r bg-surface-defaultWhite border border-border-subtle"
          style={{ scrollbarWidth: "none" }}
        >
          <Tab
            id={CANVAS_INTERACTION_IDLE_TAB_ID}
            variant="filled"
            shape="default"
            className="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0"
            aria-hidden
          >
            {null}
          </Tab>
          {toolbarTabs.map((tab) => {
            const id = String(tab.id);
            return (
              <Tab
                key={id}
                id={tab.id}
                variant="filled"
                shape="default"
                className="h-11 min-w-fit select-none"
                onPress={() => {
                  if (
                    !shouldApplyCanvasToolbarToolChange({ selectedKey: id })
                  ) {
                    return;
                  }
                  onToolChange?.(id);
                }}
              >
                <span className="flex items-center justify-center gap-8x">
                  {tab.icon && (
                    <span className="flex shrink-0 items-center justify-center">
                      {tab.icon}
                    </span>
                  )}
                  <span>{tab.label ?? id}</span>
                </span>
              </Tab>
            );
          })}
        </TabList>
      </Tabs>
      <div className="gap-8x p-8x rounded-12r bg-surface-defaultWhite border-border-subtle flex flex-row items-center border">
        <RTabs
          items={paperTabs}
          variant="filled"
          shape="default"
          defaultValue={"landscape"}
          onSelectChange={() => {}}
        />
        <Combobox
          items={SKETCH_UNITS}
          placeholder="انتخاب واحد: mm"
          className="w-[150px]"
          value={{ id: unit, label: unit }}
          onChange={(item) => {
            setUnit(item.id as SketchUnit);
          }}
        />
      </div>
    </div>
  );
};

export default SketchCanvasToolbar;
