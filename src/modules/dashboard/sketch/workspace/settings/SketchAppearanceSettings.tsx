
"use client";

import { COLORS, STROKE_POSITIONS, STROKE_SIZES, STROKE_TYPES } from "@/constants/constants";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import type {Stroke} from "@/modules/dashboard/sketch/store/Sketch.types";
import { useSketchStore } from "@/modules/dashboard/sketch/store/Sketch.store";
import Button from "st/components/Button";
import { IconLinkRoundAngle, IconPills2, IconPulse } from "icons";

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
    <div className="flex flex-col gap-16x p-16x ">
      <h6 className="heading-6 text-font-default">
        رنگ و ظاهر
      </h6>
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
            updateAppearance("fill", "#fff");
            return;
          }
          
          updateAppearance("fill", String(option.id));
        }}
        />

      {/* رنگ حاشیه */}
      {selectedItem?.stroke?.width > 0 && <Combobox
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
            />}
      {/* عرض حاشیه*/}
      <Combobox
        label="ضخامت حاشیه"
        items={strokeSizeOptions}
        labelClassName="text-font-neutral"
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
        labelClassName="text-font-neutral"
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
            updateStroke({ position: "outside" });
            return;
          }

          const position = option.id;
          
          updateStroke({ position: String(position) as Stroke["position"] });
        }}
        />}
        <div className="flex flex-col gap-8x col-span-2">
          {/* مدل حاشیه*/}
          {(selectedItem?.type !== "circle" && selectedItem?.type !== "ellipse" && selectedItem?.stroke?.width > 0) && <Combobox
            label="گوشه حاشیه"
            labelClassName="text-font-neutral"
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
          <Button variant="outlined" size="lg" iconLeft={<IconPulse />}>تبدیل حاشیه به شکل</Button>
        </div>
      </div>
      
      <div className="flex flex-col gap-8x">
        <Button size="lg" iconLeft={<IconLinkRoundAngle width={24} height={24} viewBox="0 0 24 24"/>}>جوش دادن</Button>
        <p className="caption-sm text-font-neutral">
        شکل‌های انتخاب‌شده را به یک منحنی و شکل واحد تبدیل می‌کند.
        </p>
      </div>
      <div className="flex flex-col gap-8x">
        <Button size="lg" iconLeft={<IconPills2/>}>جدا کردن اجزا</Button>
        <p className="caption-sm text-font-neutral">
        قبل از جدا کردن حروف، قسمت‌های بدنهٔ حروفی که روی هم افتاده‌اند به هم متصل می‌شوند؛ اما نقطه‌ها جدا باقی می‌مانند.
        </p>
      </div>
    </div>
  );
};

export default SketchAppearanceSettings;
