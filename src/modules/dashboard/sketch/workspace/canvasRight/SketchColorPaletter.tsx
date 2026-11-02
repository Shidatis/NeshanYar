"use client";

import { ColorSwatch } from "react-aria-components";
import Button from "st/components/Button";
import { useSketchStore } from "@/modules/dashboard/sketch/store/Sketch.store";
import { cn } from "st/utils/utils";

type Props = {
  colors: string[];
};

export default function SketchColorPalette({ colors }: Props) {
  const items = useSketchStore((state) => state.items);

  const selectedIds = useSketchStore((state) => state.selectedIds);

  const updateItem = useSketchStore((state) => state.updateItem);

  const selectedItem =
    selectedIds.length === 1
      ? items.find((item) => item.id === selectedIds[0])
      : undefined;

  const handleColorSelect = (color: string) => {
    if (!selectedItem) return;

    updateItem(selectedItem.id, (current) => ({
      ...current,
      fill: color,
    }));
  };

  return (
    <div
      aria-label="پالت رنگ داخلی"
      className="flex h-full w-10 shrink-0 scrollbar-none flex-col gap-0 overflow-y-auto"
    >
      {colors.map((color, index) => {
        const isSelected =
          selectedItem?.fill?.toLowerCase() === color.toLowerCase();

        return (
          <Button
            key={`${color}-${index}`}
            aria-label={`اعمال رنگ ${color}`}
            isDisabled={!selectedItem}
            onPress={() => handleColorSelect(color)}
            className={cn(
              `relative h-fit shrink-0 rounded-none border border-black  bg-transparent p-0!`,
              "cursor-pointer outline-none",
              "focus-visible:ring-primary-500 focus-visible:ring-2",
              "disabled:cursor-not-allowed",
              isSelected && "border-primary-500",
            )}
          >
            <ColorSwatch
              color={color}
              className="h-8 w-10 shrink-0 p-0! opacity-100"
            />
          </Button>
        );
      })}
    </div>
  );
}
