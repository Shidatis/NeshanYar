"use client";

import { useState } from "react";

import { useSketchStore } from "./store/Sketch.store";
import type { SketchItem } from "./store/Sketch.types";

import {
  IconDownload,
  IconEllipse,
  IconEllipsePill,
  IconPolygon,
  IconRectangle,
  IconSortHorizontal,
  IconSortVertical,
  IconStar,
  IconText,
  IconTriangle,
  IconUndoLeft,
  IconUndoRight,
} from "icons";

import Button from "st/components/Button";
import TextInput from "st/components/Form/TextInput";

type Dimension = "width" | "height";

type DimensionInputProps = {
  dimension: Dimension;
  value?: number;
  disabled: boolean;
  onValueChange: (value: number) => void;
};

const DimensionInput = ({
  dimension,
  value,
  disabled,
  onValueChange,
}: DimensionInputProps) => {
  const [draft, setDraft] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const unit = useSketchStore((state) => state.unit);
  const displayValue = isEditing ? draft : value != null ? String(value) : "";

  const handleChange = (raw: string) => {
    setDraft(raw);

    const normalized = raw.trim().replace(",", ".");
    if (!normalized) return;

    const numberValue = Number(normalized);

    if (!Number.isFinite(numberValue) || numberValue <= 0) {
      return;
    }

    onValueChange(numberValue);
  };

  return (
    <div
      onFocusCapture={() => {
        setDraft(value != null ? String(value) : "");
        setIsEditing(true);
      }}
      onBlurCapture={() => {
        setIsEditing(false);
      }}
    >
      <TextInput
        name={dimension}
        value={displayValue}
        onChange={(value) => handleChange(String(value ?? ""))}
        isDisabled={disabled}
        size="sm"
        Left={<span className="text-font-neutral">{unit}</span>}
        Right={
          <span className="text-font-neutral">
            {dimension === "height" ? "ارتفاع" : "عرض"}
          </span>
        }
        className="w-fit max-w-[120px]"
        number
        hasDecimal
      />
    </div>
  );
};

const SketchToolbar = () => {
  const items = useSketchStore((state) => state.items);

  const selectedIds = useSketchStore((state) => state.selectedIds);

  const setActiveTool = useSketchStore((state) => state.setActiveTool);

  const updateItem = useSketchStore((state) => state.updateItem);

  const selectedItem =
    selectedIds.length === 1
      ? items.find((item) => item.id === selectedIds[0])
      : undefined;

  // فعلاً فقط شکل‌هایی که ابعاد مستقیم دارند
  const canResize =
    selectedItem !== undefined &&
    selectedItem.type !== "text" &&
    selectedItem.type !== "path";

  const changeDimension = (dimension: Dimension, value: number) => {
    if (!canResize || !selectedItem) return;

    updateItem(selectedItem.id, (current): SketchItem => {
      if (current.type === "text" || current.type === "path") {
        return current;
      }

      // حفظ نسبت یکسان طول و عرض دایره
      if (current.type === "circle") {
        return {
          ...current,
          width: value,
          height: value,
        };
      }

      return {
        ...current,
        [dimension]: value,
      };
    });
  };

  return (
    <div className="p-16x gap-16x bg-surface-defaultWhite border-border-subtle flex items-center justify-between border">
      <div className="gap-8x flex w-full flex-row items-center">
        <Button
          color="ghost"
          size="lg"
          iconRight={<IconText width={24} height={24} />}
          onPress={() => setActiveTool("text")}
        >
          متن
        </Button>

        <Button
          color="ghost"
          size="lg"
          iconRight={<IconRectangle width={24} height={24} />}
          onPress={() => setActiveTool("rectangle")}
        >
          مستطیل
        </Button>

        <Button
          color="ghost"
          size="lg"
          iconRight={<IconEllipse width={24} height={24} />}
          onPress={() => setActiveTool("circle")}
        >
          دایره
        </Button>

        <Button
          color="ghost"
          size="lg"
          iconLeft={<IconEllipsePill width={24} height={24} />}
          onPress={() => setActiveTool("ellipse")}
        >
          بیضی
        </Button>

        <Button
          color="ghost"
          size="lg"
          iconRight={<IconTriangle width={24} height={24} />}
          onPress={() => setActiveTool("triangle")}
        >
          مثلث
        </Button>

        <Button
          color="ghost"
          size="lg"
          iconRight={<IconPolygon width={24} height={24} />}
          onPress={() => setActiveTool("polygon")}
        >
          5ضلعی
        </Button>

        <Button
          color="ghost"
          size="lg"
          iconRight={<IconStar width={24} height={24} />}
          onPress={() => setActiveTool("star")}
        >
          ستاره
        </Button>
      </div>

      <div className="gap-8x flex shrink-0 flex-row items-center">
        <div className="gap-8x text-font-neutral flex flex-row items-center">
          <DimensionInput
            key={`${selectedItem?.id ?? "none"}-height`}
            dimension="height"
            value={canResize ? selectedItem.height : undefined}
            disabled={!canResize}
            onValueChange={(value) => changeDimension("height", value)}
          />
          x
          <DimensionInput
            key={`${selectedItem?.id ?? "none"}-width`}
            dimension="width"
            value={canResize ? selectedItem.width : undefined}
            disabled={!canResize}
            onValueChange={(value) => changeDimension("width", value)}
          />
        </div>

        <Button
          color="ghost"
          size="lg"
          iconLeft={<IconSortHorizontal width={24} height={24} />}
        >
          آینه افقی
        </Button>
        <Button
          color="ghost"
          size="lg"
          iconLeft={<IconSortVertical width={24} height={24} />}
        >
          آینه عمودی
        </Button>
        <Button
          color="ghost"
          size="lg"
          iconRight={<IconUndoRight width={24} height={24} />}
        >
          بازانجام
        </Button>

        <Button
          color="ghost"
          size="lg"
          iconLeft={<IconUndoLeft width={24} height={24} />}
        >
          بازگردانی
        </Button>
      </div>

      <Button
        size="lg"
        iconRight={<IconDownload width={24} height={24} className="shrink-0" />}
        className="shrink-0"
      >
        خروجی گرفتن
      </Button>
    </div>
  );
};

export default SketchToolbar;
