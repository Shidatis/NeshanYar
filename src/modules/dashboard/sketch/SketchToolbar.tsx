"use client";
import { memo } from "react";
import SketchAlignment from "./components/SketchAlignment";
import type { Alignment } from "./operations/align-selection/definition";
import type { SketchSession } from "./application/editor/SketchSession";
import SketchSelectionProperties from "./SketchSelectionProperties";

import {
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
  const toolColor = (id: SketchToolbarToolId) =>
    activeToolId === id ? ("primary" as const) : ("ghost" as const);

  return (
    <div className="p-16x gap-16x border-border-subtle bg-surface-defaultWhite flex items-center border">
      <div className="gap-8x flex w-full flex-row items-center">
        <Button
          color={toolColor("text")}
          size="lg"
          iconRight={<IconText width={24} height={24} />}
          onPress={() => onToolChange("text")}
          aria-pressed={activeToolId === "text"}
          data-active-tool={activeToolId === "text" ? "true" : undefined}
        >
          متن
        </Button>

        <Button
          color={toolColor("rectangle")}
          size="lg"
          iconRight={<IconRectangle width={24} height={24} />}
          onPress={() => onToolChange("rectangle")}
          aria-pressed={activeToolId === "rectangle"}
          data-active-tool={activeToolId === "rectangle" ? "true" : undefined}
        >
          مستطیل
        </Button>

        <Button
          color={toolColor("circle")}
          size="lg"
          iconRight={<IconEllipse width={24} height={24} />}
          onPress={() => onToolChange("circle")}
          aria-pressed={activeToolId === "circle"}
          data-active-tool={activeToolId === "circle" ? "true" : undefined}
        >
          دایره
        </Button>

        <Button
          color={toolColor("ellipse")}
          size="lg"
          iconLeft={<IconEllipsePill width={24} height={24} />}
          onPress={() => onToolChange("ellipse")}
          aria-pressed={activeToolId === "ellipse"}
          data-active-tool={activeToolId === "ellipse" ? "true" : undefined}
        >
          بیضی
        </Button>

        <Button
          color={toolColor("triangle")}
          size="lg"
          iconRight={<IconTriangle width={24} height={24} />}
          onPress={() => onToolChange("triangle")}
          aria-pressed={activeToolId === "triangle"}
          data-active-tool={activeToolId === "triangle" ? "true" : undefined}
        >
          مثلث
        </Button>

        <Button
          color={toolColor("pentagon")}
          size="lg"
          iconRight={<IconPolygon width={24} height={24} />}
          onPress={() => onToolChange("pentagon")}
          aria-pressed={activeToolId === "pentagon"}
          data-active-tool={activeToolId === "pentagon" ? "true" : undefined}
        >
          5ضلعی
        </Button>

        <Button
          color={toolColor("star")}
          size="lg"
          iconRight={<IconStar width={24} height={24} />}
          onPress={() => onToolChange("star")}
          aria-pressed={activeToolId === "star"}
          data-active-tool={activeToolId === "star" ? "true" : undefined}
        >
          ستاره
        </Button>
      </div>

      <SketchSelectionProperties session={session} />

      <div className="gap-16x flex shrink-0 flex-row flex-wrap items-center ">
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
  );
};

export default memo(SketchToolbar);
