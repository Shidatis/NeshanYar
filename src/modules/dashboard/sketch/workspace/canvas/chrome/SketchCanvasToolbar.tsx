"use client";
import { memo } from "react";

import { SKETCH_UNITS } from "@/constants/constants";
import {
  IconAltArrowDown,
  IconCursor,
  IconHandShake,
  IconRuler,
} from "icons";
import ActionMenu from "st/components/ActionMenu";
import Button from "st/components/Button";
import Combobox from "st/components/Form/Combobox/Combobox";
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
  /** Inline next to the main sketch tools (no sticky canvas chrome). */
  embedded?: boolean;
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

function InteractionTabs({
  activeToolId,
  measureActive,
  onToolChange,
  onToggleMeasure,
}: {
  activeToolId: string;
  measureActive?: boolean;
  onToolChange?: (toolId: string) => void;
  onToggleMeasure?: () => void;
}) {
  return (
    <Tabs
      selectedKey={resolveCanvasInteractionSelectedKey(activeToolId)}
      className="shrink-0 overflow-hidden"
    >
      <TabList
        aria-label="canvas-interaction-tools"
        className="gap-8x p-8x rounded-12r bg-surface-default border-border-subtle flex flex-row items-center border shadow-sm"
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
              className={`h-11 min-w-fit select-none ${
                id === "ruler" && measureActive
                  ? "bg-[#0C9E9E]/15 text-[#0C9E9E]"
                  : ""
              }`}
              onPress={() => {
                if (id === "ruler") {
                  onToggleMeasure?.();
                  return;
                }
                if (!shouldApplyCanvasToolbarToolChange({ selectedKey: id })) {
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
  );
}

function PaperControls({
  pageOrientation,
  onPageOrientationChange,
  displayUnit,
  onUnitChange,
  compact,
}: {
  pageOrientation: "landscape" | "portrait";
  onPageOrientationChange?: (orientation: "landscape" | "portrait") => void;
  displayUnit?: DisplayUnit;
  onUnitChange?: (unit: DisplayUnit) => void;
  compact?: boolean;
}) {
  return (
    <>
      <Tabs selectedKey={pageOrientation} className="shrink-0 overflow-hidden">
        <TabList
          aria-label="page-orientation"
          className={
            compact
              ? "gap-4x flex h-full flex-row items-stretch"
              : "gap-8x flex flex-row items-center"
          }
          style={{ scrollbarWidth: "none" }}
        >
          {paperTabs.map((tab) => (
            <Tab
              key={String(tab.id)}
              id={tab.id}
              variant="filled"
              shape="default"
              className={
                compact
                  ? "min-w-fit select-none px-8x"
                  : "h-11 min-w-fit select-none"
              }
              onPress={() => {
                if (tab.id === "landscape" || tab.id === "portrait") {
                  onPageOrientationChange?.(tab.id);
                }
              }}
            >
              {tab.label}
            </Tab>
          ))}
        </TabList>
      </Tabs>
      <Combobox
        portal
        size="sm"
        items={SKETCH_UNITS}
        placeholder="انتخاب واحد"
        className={compact ? "w-20" : "w-24 sm:w-37.5"}
        value={{ id: displayUnit, label: displayUnit }}
        onChange={(item) => {
          if (item.id === "mm" || item.id === "cm" || item.id === "inch") {
            onUnitChange?.(item.id);
          }
        }}
      />
    </>
  );
}

const SketchCanvasToolbar = ({
  activeToolId = "select",
  onToolChange,
  pageOrientation = "portrait",
  onPageOrientationChange,
  displayUnit,
  onUnitChange,
  measureActive,
  onToggleMeasure,
  embedded = false,
}: SketchCanvasToolbarProps) => {
  const interactionId = measureActive
    ? "ruler"
    : resolveCanvasInteractionTabValue(activeToolId);
  const interaction = toolbarTabs.find((tab) => tab.id === interactionId);

  const mobileInteractionMenu = (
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
          className="h-full min-h-11 shadow-sm"
          iconRight={interaction?.icon ?? <IconCursor />}
          iconLeft={<IconAltArrowDown width={16} height={16} />}
        >
          {interaction?.label ?? "ابزار بوم"}
        </Button>
      }
    />
  );

  if (embedded) {
    return (
      <div
        data-rulers-visible={measureActive ? "true" : "false"}
        className="gap-8x flex shrink-0 flex-row items-center"
      >
        {/* Desktop: full interaction tabs */}
        <div className="hidden lg:block">
          <InteractionTabs
            activeToolId={activeToolId}
            measureActive={measureActive}
            onToolChange={onToolChange}
            onToggleMeasure={onToggleMeasure}
          />
        </div>
        {/* Mobile: compact menu */}
        <div className="lg:hidden">{mobileInteractionMenu}</div>

        {/* Desktop: boxed paper + unit */}
        <div className="gap-8x p-8x rounded-12r bg-surface-default border-border-subtle hidden shrink-0 flex-row items-center border shadow-sm lg:flex">
          <PaperControls
            pageOrientation={pageOrientation}
            onPageOrientationChange={onPageOrientationChange}
            displayUnit={displayUnit}
            onUnitChange={onUnitChange}
          />
        </div>
        {/* Mobile: flat paper + unit (height forced by toolbar CSS) */}
        <div className="gap-8x flex shrink-0 flex-row items-stretch lg:hidden">
          <PaperControls
            compact
            pageOrientation={pageOrientation}
            onPageOrientationChange={onPageOrientationChange}
            displayUnit={displayUnit}
            onUnitChange={onUnitChange}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      data-rulers-visible={measureActive ? "true" : "false"}
      className="gap-16x px-16x py-16x sticky top-0 z-10 flex w-full flex-row items-center justify-start overflow-x-auto border-transparent bg-conic-0 max-lg:gap-8x max-lg:px-12x max-lg:py-8x lg:justify-center-safe"
    >
      {/* Mobile: dropdown + boxed paper/unit (as in design) */}
      <div className="gap-8x flex shrink-0 flex-row items-stretch lg:hidden">
        <div className="flex shrink-0 self-stretch [&_button]:h-full">
          {mobileInteractionMenu}
        </div>
        <div className="gap-4x p-4x rounded-12r bg-surface-default border-border-subtle flex shrink-0 flex-row items-center border shadow-sm">
          <PaperControls
            compact
            pageOrientation={pageOrientation}
            onPageOrientationChange={onPageOrientationChange}
            displayUnit={displayUnit}
            onUnitChange={onUnitChange}
          />
        </div>
      </div>
      {/* Desktop: full tabs + boxed paper/unit */}
      <div className="gap-16x hidden flex-row items-center lg:flex">
        <InteractionTabs
          activeToolId={activeToolId}
          measureActive={measureActive}
          onToolChange={onToolChange}
          onToggleMeasure={onToggleMeasure}
        />
        <div className="gap-8x p-8x rounded-12r bg-surface-default border-border-subtle flex shrink-0 flex-row items-center border shadow-sm">
          <PaperControls
            pageOrientation={pageOrientation}
            onPageOrientationChange={onPageOrientationChange}
            displayUnit={displayUnit}
            onUnitChange={onUnitChange}
          />
        </div>
      </div>
    </div>
  );
};

export default memo(SketchCanvasToolbar);
