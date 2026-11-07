"use client";

import { useRef, useState } from "react";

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
import TextInput from "st/components/Form/TextInput";
import { DisplayUnit } from "./domain/documents";
import { ShapeProperty } from "./operations/set-shape-property/definition";

type ToolbarToolId =
  | "select"
  | "text"
  | "rectangle"
  | "circle"
  | "ellipse"
  | "triangle"
  | "pentagon"
  | "star";

type ToolbarPropertyValues = {
  id: string;
  width: number;
  height: number;
  rotation: number;
};

interface SketchToolbarProps {
  canUndo: boolean;
  canRedo: boolean;
  handleUndo: () => void;
  handleRedo: () => void;
  onToolChange: (toolId: ToolbarToolId) => void;
  propertyValues: ToolbarPropertyValues | null;
  displayUnit: DisplayUnit;
  onPropertyCommit: (property: ShapeProperty, value: number) => void;
}

type PropertyInputProps = {
  property: ShapeProperty;
  value?: number;
  unit: string;
  disabled: boolean;
  onCommit: (value: number) => void;
};

const PropertyInput = ({
  property,
  value,
  unit,
  disabled,
  onCommit,
}: PropertyInputProps) => {
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const cancelRef = useRef(false);

  const displayedNumber =
    value === undefined ? "" : String(Number(value.toFixed(3)));

  const labels = {
    width: "عرض",
    height: "ارتفاع",
    rotation: "چرخش",
  };
  const className = `w-fit ${property === "rotation" ? "max-w-[85px]" : "max-w-[130px]"}`;

  return (
    <div
      onFocusCapture={() => {
        cancelRef.current = false;
        setDraft(displayedNumber);
        setEditing(true);
      }}
      onBlurCapture={() => {
        if (!cancelRef.current) {
          const normalized = draft.trim().replace(",", ".");
          const parsed = Number(normalized);

          if (
            normalized !== "" &&
            Number.isFinite(parsed) &&
            (property === "rotation" || parsed > 0) &&
            parsed !== Number(displayedNumber)
          ) {
            onCommit(parsed);
          }
        }

        cancelRef.current = false;
        setEditing(false);
      }}
      onKeyDownCapture={(event) => {
        if (event.key === "Escape") {
          cancelRef.current = true;
          (event.target as HTMLElement).blur();
        }

        if (event.key === "Enter") {
          (event.target as HTMLElement).blur();
        }
      }}
    >
      <TextInput
        name={property}
        size="sm"
        value={editing ? draft : displayedNumber}
        onChange={(next) => setDraft(String(next ?? ""))}
        placeholder={labels[property]}
        isDisabled={disabled}
        Left={<span className="text-font-neutral">{unit}</span>}
        // Right={
        //   <span className="text-font-neutral pl!">{labels[property]}</span>
        // }
        className={className}
        hasDecimal
      />
    </div>
  );
};

const SketchToolbar = ({
  canUndo,
  canRedo,
  handleUndo,
  handleRedo,
  onToolChange,
  propertyValues,
  displayUnit,
  onPropertyCommit,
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
        {/* <PropertyInput
          key={`${propertyValues?.id ?? "none"}-rotation`}
          property="rotation"
          value={propertyValues?.rotation}
          unit="°"
          disabled={!propertyValues}
          onCommit={(value) => onPropertyCommit("rotation", value)}
        /> */}
        <div className="gap-8x flex flex-row items-center">
          <PropertyInput
            key={`${propertyValues?.id ?? "none"}-height`}
            property="height"
            value={propertyValues?.height}
            unit={displayUnit}
            disabled={!propertyValues}
            onCommit={(value) => onPropertyCommit("height", value)}
          />
          <span className="text-font-neutral">x</span>
          <PropertyInput
            key={`${propertyValues?.id ?? "none"}-width`}
            property="width"
            value={propertyValues?.width}
            unit={displayUnit}
            disabled={!propertyValues}
            onCommit={(value) => onPropertyCommit("width", value)}
          />
        </div>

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
