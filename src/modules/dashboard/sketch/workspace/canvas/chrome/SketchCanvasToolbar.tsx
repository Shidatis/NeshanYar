"use client";
import { memo } from "react";

import { SKETCH_UNITS } from "@/constants/constants";
import { IconAltArrowDown, IconCursor, IconHandShake, IconRuler } from "icons";
import ActionMenu from "st/components/ActionMenu";
import Button from "st/components/Button";
import Combobox from "st/components/Form/Combobox/Combobox";
import { Tab, TabList, Tabs } from "st/components/Tab/Tab";
import { DisplayUnit } from "@/modules/dashboard/sketch/domain/documents";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

export type CanvasToolId = "select" | "hand" | "knife";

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
    id: "knife",
    label: "برش",
    icon: (
      <svg
        aria-hidden="true"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      >
        <circle cx="6" cy="6" r="3" />
        <circle cx="6" cy="18" r="3" />
        <path d="M8 8L21 20M8 16L21 4" />
      </svg>
    ),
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
  onToolChange?: (toolId: CanvasToolId) => void;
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
  readOnly?: boolean;
}

/**
 * Which interaction tab (if any) should appear selected.
 * Draw/text tools → null (no Select/Hand selected). Driven solely by Editor activeToolId.
 */
export function resolveCanvasInteractionTabValue(
  activeToolId: string,
): CanvasToolId | null {
  return activeToolId === "select" ||
    activeToolId === "hand" ||
    activeToolId === "knife"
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

/** Only select/hand/knife change the Editor tool; command tabs are ignored. */
export function shouldApplyCanvasToolbarToolChange(input: {
  selectedKey: string;
}): boolean {
  return resolveCanvasInteractionTabValue(input.selectedKey) !== null;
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
  readOnly = false,
}: {
  activeToolId: string;
  measureActive?: boolean;
  onToolChange?: (toolId: CanvasToolId) => void;
  onToggleMeasure?: () => void;
  readOnly?: boolean;
}) {
  const notifyPlanLock = useNotifyPlanLock();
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
              aria-label={tab.label}
              variant="filled"
              shape="default"
              className={`h-11 min-w-fit select-none ${
                id === "ruler" && measureActive
                  ? "bg-surface-brandSubtle text-font-brand"
                  : ""
              }`}
              onPress={() => {
                if (readOnly && id === "knife") {
                  notifyPlanLock?.("design");
                  return;
                }
                if (id === "ruler") {
                  onToggleMeasure?.();
                  return;
                }
                const tool = resolveCanvasInteractionTabValue(id);
                if (tool) onToolChange?.(tool);
              }}
            >
              <span
                title={tab.label}
                className="gap-8x flex items-center justify-center"
              >
                {tab.icon && (
                  <span className="flex shrink-0 items-center justify-center">
                    {tab.icon}
                  </span>
                )}
                <span data-interaction-label>{tab.label ?? id}</span>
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
  readOnly = false,
}: {
  pageOrientation: "landscape" | "portrait";
  onPageOrientationChange?: (orientation: "landscape" | "portrait") => void;
  displayUnit?: DisplayUnit;
  onUnitChange?: (unit: DisplayUnit) => void;
  compact?: boolean;
  readOnly?: boolean;
}) {
  const notifyPlanLock = useNotifyPlanLock();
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
                  ? "px-8x min-w-fit select-none"
                  : "h-11 min-w-fit select-none"
              }
              onPress={() => {
                if (readOnly) {
                  notifyPlanLock?.("design");
                  return;
                }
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
        className="w-[100px] shrink-0"
        value={{ id: displayUnit, label: displayUnit }}
        onChange={(item) => {
          if (readOnly) {
            notifyPlanLock?.("design");
            return;
          }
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
  readOnly = false,
}: SketchCanvasToolbarProps) => {
  const notifyPlanLock = useNotifyPlanLock();
  const interactionId = measureActive
    ? "ruler"
    : resolveCanvasInteractionTabValue(activeToolId);
  const interaction = toolbarTabs.find((tab) => tab.id === interactionId);

  const mobileInteractionMenu = (
    <ActionMenu
      ariaLabel="ابزار بوم"
      items={toolbarTabs.map((tool) => ({
        id: tool.id,
        label: tool.label,
        onAction: () => {
          if (readOnly && tool.id === "knife") {
            notifyPlanLock?.("design");
            return;
          }
          if (tool.id === "ruler") onToggleMeasure?.();
          else {
            const id = resolveCanvasInteractionTabValue(tool.id);
            if (id) onToolChange?.(id);
          }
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
        className="gap-8x flex shrink-0 flex-row items-center xl:shrink xl:flex-wrap xl:justify-center"
      >
        {/* Desktop: full interaction tabs */}
        <div className="hidden xl:block">
          <InteractionTabs
            activeToolId={activeToolId}
            measureActive={measureActive}
            onToolChange={onToolChange}
            onToggleMeasure={onToggleMeasure}
            readOnly={readOnly}
          />
        </div>
        {/* Mobile: compact menu */}
        <div className="xl:hidden">{mobileInteractionMenu}</div>

        {/* Desktop: boxed paper + unit */}
        <div
          data-paper-controls
          className="gap-8x p-8x rounded-12r bg-surface-default border-border-subtle hidden shrink-0 flex-row items-center border shadow-sm xl:flex"
        >
          <PaperControls
            pageOrientation={pageOrientation}
            onPageOrientationChange={onPageOrientationChange}
            displayUnit={displayUnit}
            onUnitChange={onUnitChange}
            readOnly={readOnly}
          />
        </div>
        {/* Mobile: flat paper + unit (height forced by toolbar CSS) */}
        <div className="gap-8x flex shrink-0 flex-row items-stretch xl:hidden">
          <PaperControls
            compact
            pageOrientation={pageOrientation}
            onPageOrientationChange={onPageOrientationChange}
            displayUnit={displayUnit}
            onUnitChange={onUnitChange}
            readOnly={readOnly}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      data-rulers-visible={measureActive ? "true" : "false"}
      className="gap-16x px-16x py-16x max-xl:gap-8x max-xl:px-12x max-xl:py-8x sticky top-0 z-10 flex w-full flex-row items-center justify-start overflow-x-auto border-transparent bg-conic-0 xl:flex-wrap xl:justify-center-safe xl:overflow-visible"
    >
      {/* Mobile: dropdown + boxed paper/unit (as in design) */}
      <div className="gap-8x flex shrink-0 flex-row items-stretch xl:hidden">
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
            readOnly={readOnly}
          />
        </div>
      </div>
      {/* Desktop: full tabs + boxed paper/unit */}
      <div className="gap-16x hidden flex-row items-center xl:flex xl:flex-wrap xl:justify-center">
        <InteractionTabs
          activeToolId={activeToolId}
          measureActive={measureActive}
          onToolChange={onToolChange}
          onToggleMeasure={onToggleMeasure}
          readOnly={readOnly}
        />
        <div className="gap-8x p-8x rounded-12r bg-surface-default border-border-subtle flex shrink-0 flex-row items-center border shadow-sm">
          <PaperControls
            pageOrientation={pageOrientation}
            onPageOrientationChange={onPageOrientationChange}
            displayUnit={displayUnit}
            onUnitChange={onUnitChange}
            readOnly={readOnly}
          />
        </div>
      </div>
    </div>
  );
};

export default memo(SketchCanvasToolbar);
