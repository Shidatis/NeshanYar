
"use client";

import { COLORS, STROKE_POSITIONS, STROKE_SIZES, STROKE_TYPES } from "@/constants/constants";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import type {Stroke} from "@/modules/dashboard/sketch/store/Sketch.types";
import { useSketchStore } from "@/modules/dashboard/sketch/store/Sketch.store";

const colorOptions: ComboOption[] = COLORS.map((hex) => ({
  id: hex,
  label: hex,
  color: hex,
}));

const SketchAppearanceSettings = () => {
  const items = useSketchStore((state) => state.items);
  const selectedIds = useSketchStore((state) => state.selectedIds);
  const updateItem = useSketchStore((state) => state.updateItem);

  const selectedItem =
    selectedIds.length === 1
      ? items.find((item) => item.id === selectedIds[0])
      : undefined;
  const updateStroke = (changes: Partial<Stroke>) => {
    if(!selectedItem) return;
    updateItem(selectedItem.id, (current) => ({
      ...current,
      stroke:{
        color:"none",
        width:0,
        type: "miter",
        position : "center",
        ...current.stroke,
        ...changes,
      },
    }));
  };
  const updateAppearance = (
    property: "fill" | "stroke",
    color: string
  ) => {
    if (!selectedItem) return;

    updateItem(selectedItem.id, (current) => {
      if (property === "fill") {
        return { ...current, fill: color };
      }
    
      return {
        ...current,
        stroke: {
          color,
          width: current.stroke?.width ?? 1,
          type: current.stroke?.type ?? "miter",
          position: current.stroke?.position ?? "center",
        },
      };
    });
  };
  const strokeSizeOptions = STROKE_SIZES.map((size) => ({
    id: size,
    label: size.toString(),
  }))

  return (
    <div className="flex flex-col gap-16x p-16x">
      <div className="grid grid-cols-2 gap-16x">
        {/* رنگ داخلی */}
      <Combobox
        label="رنگ پرشدگی"
        labelClassName="text-font-neutral"
        items={colorOptions}
        colorOnly
        // hasClear={false}
        isDisabled={!selectedItem}
        
        value={
          colorOptions.find(
            (option) => option.id === selectedItem?.fill
          ) ?? null
        }
        onChange={(option) => {
          if (!option) {
            updateAppearance("fill", "none");
            return;
          }

          updateAppearance("fill", String(option.id));
        }}
      />

      {/* رنگ حاشیه */}
      <Combobox
        label="رنگ حاشیه"
        labelClassName="text-font-neutral"
        items={colorOptions}
        colorOnly
        // hasClear={false}
        isDisabled={!selectedItem}
        value={
          colorOptions.find(
            (option) => option.id === selectedItem?.stroke?.color
          ) ?? null
        }
        onChange={(option) => {
          console.log("onChange called",option);
          if (!option) {
            const width = Math.max(selectedItem?.stroke?.width ?? 0,1);
            updateStroke(
              {
                 color: width > 0 ? "#111" : "none",
             });
            return;
          }

          updateStroke({
            color:String(option.id),
            width: Math.max(selectedItem?.stroke?.width ?? 0,1),
          });
        }}
      />
      {/* عرض حاشیه*/}
      <Combobox
        label="ضخامت حاشیه"
        items={strokeSizeOptions}
        // hasClear={true}
        
        // isDisabled={!selectedItem}
        value={
          strokeSizeOptions.find(
            (option) =>
              Number(option.id) === selectedItem?.stroke?.width
          ) ?? null
        }
        onChange={(option) => {
          if (!option) {
            updateStroke({ width: 0,color: "none" });
            return;
          }

          const width = Number(option.id);
          const color = selectedItem?.stroke?.color === "none" ? "#111" : selectedItem?.stroke?.color;
          if (!Number.isFinite(width) || width < 0) {
            return;
          }
          updateStroke({ width,color });
        }}
      />
      {/* موقعیت حاشیه*/}
     { selectedItem?.stroke?.width > 0 && <Combobox
        label="موقعیت حاشیه"
        items={STROKE_POSITIONS}
        // hasClear={false}
        // isDisabled={!selectedItem}
        value={
          STROKE_POSITIONS.find(
            (option) =>
              option.id === (selectedItem?.stroke?.position)
          ) ?? null
        }
        onChange={(option) => {
          if (!option) {
            updateStroke({ position: "center" });
            return;
          }

          const position = option.id;

          updateStroke({ position: String(position) as Stroke["position"] });
        }}
      />}
      {/* مدل حاشیه*/}
      {(selectedItem?.type !== "circle" && selectedItem?.type !== "ellipse" && selectedItem?.stroke?.width > 0) && <Combobox
        label="مدل گوشه حاشیه"
        items={STROKE_TYPES}
        // hasClear={false}
        // isDisabled={!selectedItem}
        value={
          STROKE_TYPES.find(
            (option) =>
              option.id === (selectedItem?.stroke?.type)
          ) ?? null
        }
        onChange={(option) => {
          if (!option) {
            updateStroke({ type: "miter" });
            return;
          }

          const type = option.id;

          updateStroke({ type: String(type) as Stroke["type"] });
        }}
      />}
      </div>

    </div>
  );
};

export default SketchAppearanceSettings;
