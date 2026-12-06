"use client";
import { memo } from "react";

import { SKETCH_UNITS } from "@/constants/constants";
import {
  IconAltArrowDown,
  IconCursor,
  IconFolderOpen,
  IconHandShake,
  IconImport,
  IconRuler,
} from "icons";
import ActionMenu from "st/components/ActionMenu";
import Button from "st/components/Button";
import Combobox from "st/components/Form/Combobox/Combobox";
import RTabs from "st/components/Tab/RTabs";
import { Tab, TabList, Tabs } from "st/components/Tab/Tab";
import { DisplayUnit } from "@/modules/dashboard/sketch/domain/documents";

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
    label: "افزودن svg",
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
    label: "عرضی",
    render: <></>,
  },
  {
    id: "portrait",
    label: "طولی",
    render: <></>,
  },
];

interface SketchCanvasToolbarProps {
  pageOrientation?: "landscape" | "portrait";
  onPageOrientationChange?: (orientation: "landscape" | "portrait") => void;
  activeToolId?: string;
  onToolChange?: (toolId: string) => void;
  /** Toolbar "svg": incremental SVG Import (DesignNext "افزودن SVG"). */
  onImportSvg?: () => void;
  onOpenSvg?: () => void;
  displayUnit?: DisplayUnit;
  onUnitChange?: (unit: DisplayUnit) => void;
  /** Toolbar "ruler": show / hide the canvas rulers (view only). */
  measureActive?: boolean;
  onToggleMeasure?: () => void;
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
  onImportSvg,
  pageOrientation = "portrait",
  onPageOrientationChange,
  onOpenSvg,
  displayUnit,
  onUnitChange,
  measureActive,
  onToggleMeasure,
}: SketchCanvasToolbarProps) => {
  const interactionId = measureActive
    ? "ruler"
    : resolveCanvasInteractionTabValue(activeToolId);
  const interaction = toolbarTabs.find((tab) => tab.id === interactionId);
  return (
    <div
      data-rulers-visible={measureActive ? "true" : "false"}
      className="gap-16x px-16x py-16x sticky top-0 z-10 flex w-full flex-row items-center justify-start overflow-x-auto border-transparent bg-conic-0 max-lg:gap-2 max-lg:px-2 max-lg:py-2 lg:justify-center-safe"
    >
      <div className="flex shrink-0 self-stretch lg:hidden">
        <ActionMenu
          ariaLabel="ابزار بوم"
          items={toolbarTabs.slice(0, 3).map((tool) => ({
            id: tool.id,
            label: tool.label,
            onAction: () => {
              if (tool.id === "ruler") onToggleMeasure?.();
              else onToolChange?.(tool.id);
            },
          }))}
          trigger={
            <Button
              size="lg"
              color="ghost"
              variant="outlined"
              className="h-auto min-h-11 self-stretch"
              iconRight={interaction?.icon ?? <IconCursor />}
              iconLeft={<IconAltArrowDown width={16} height={16} />}
            >
              {interaction?.label ?? "ابزار بوم"}
            </Button>
          }
        />
      </div>
      <Tabs
        selectedKey={resolveCanvasInteractionSelectedKey(activeToolId)}
        className="hidden shrink-0 overflow-hidden lg:block"
      >
        <TabList
          aria-label="canvas-interaction-tools"
          className="gap-8x p-8x rounded-12r bg-surface-defaultWhite border-border-subtle flex flex-row items-center border"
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
                className={`h-11 min-w-fit select-none ${id === "open" || id === "svg" ? "max-lg:hidden" : ""} ${
                  id === "ruler" && measureActive
                    ? "bg-[#0C9E9E]/15 text-[#0C9E9E]"
                    : ""
                }`}
                onPress={() => {
                  if (id === "ruler") {
                    onToggleMeasure?.();
                    return;
                  }
                  if (id === "open") {
                    onOpenSvg?.();
                    return;
                  }
                  if (id === "svg") {
                    onImportSvg?.();
                    return;
                  }
                  if (
                    !shouldApplyCanvasToolbarToolChange({ selectedKey: id })
                  ) {
                    return;
                  }
                  onToolChange?.(id);
                }}
              >
                <span className="gap-8x flex items-center justify-center">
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
      <div className="gap-8x p-8x rounded-12r bg-surface-defaultWhite border-border-subtle flex shrink-0 flex-row items-center border max-lg:p-1">
        <RTabs
          items={paperTabs}
          variant="filled"
          shape="default"
          value={pageOrientation}
          onSelectChange={(key) => {
            if (key === "landscape" || key === "portrait")
              onPageOrientationChange?.(key);
          }}
        />
        <Combobox
          portal
          items={SKETCH_UNITS}
          placeholder="انتخاب واحد"
          className="w-24 sm:w-37.5"
          value={{ id: displayUnit, label: displayUnit }}
          onChange={(item) => {
            if (item.id === "mm" || item.id === "cm" || item.id === "inch") {
              onUnitChange?.(item.id);
            }
          }}
        />
      </div>
    </div>
  );
};

export default memo(SketchCanvasToolbar);
