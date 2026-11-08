"use client";

import {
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

type ToolbarToolId =
  | "select"
  | "text"
  | "rectangle"
  | "circle"
  | "ellipse"
  | "triangle"
  | "pentagon"
  | "star";

interface SketchToolbarProps {
  canUndo: boolean;
  canRedo: boolean;
  handleUndo: () => void;
  handleRedo: () => void;
  onToolChange: (toolId: ToolbarToolId) => void;
}

const SketchToolbar = ({
  canUndo,
  canRedo,
  handleUndo,
  handleRedo,
  onToolChange,
}: SketchToolbarProps) => {
  return (
    <div className="py-8x px-16x gap-16x bg-surface-defaultWhite border-border-subtle flex items-center border">
      <div className="gap-8x flex w-full flex-row items-center">
        <Button
          color="ghost"
          size="lg"
          iconRight={<IconText width={24} height={24} />}
          onPress={() => onToolChange("text")}
        >
          متن
        </Button>

        <Button
          color="ghost"
          size="lg"
          iconRight={<IconRectangle width={24} height={24} />}
          onPress={() => onToolChange("rectangle")}
        >
          مستطیل
        </Button>

        <Button
          color="ghost"
          size="lg"
          iconRight={<IconEllipse width={24} height={24} />}
          onPress={() => onToolChange("circle")}
        >
          دایره
        </Button>

        <Button
          color="ghost"
          size="lg"
          iconLeft={<IconEllipsePill width={24} height={24} />}
          onPress={() => onToolChange("ellipse")}
        >
          بیضی
        </Button>

        <Button
          color="ghost"
          size="lg"
          iconRight={<IconTriangle width={24} height={24} />}
          onPress={() => onToolChange("triangle")}
        >
          مثلث
        </Button>

        <Button
          color="ghost"
          size="lg"
          iconRight={<IconPolygon width={24} height={24} />}
          onPress={() => onToolChange("pentagon")}
        >
          5ضلعی
        </Button>

        <Button
          color="ghost"
          size="lg"
          iconRight={<IconStar width={24} height={24} />}
          onPress={() => onToolChange("star")}
        >
          ستاره
        </Button>
      </div>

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
        <Button size="lg" variant="outlined" color="error" className="shrink-0">
          پاکسازی صفحه
        </Button>
        <Button
          size="lg"
          iconRight={
            <IconDownload width={24} height={24} className="shrink-0" />
          }
          className="shrink-0"
        >
          خروجی گرفتن
        </Button>
      </div>
    </div>
  );
};

export default SketchToolbar;
