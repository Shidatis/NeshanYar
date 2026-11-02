"use client";

import {
  COLORS,
  STROKE_POSITIONS,
  STROKE_SIZES,
  STROKE_TYPES,
} from "@/constants/constants";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import type { Stroke } from "@/modules/dashboard/sketch/store/Sketch.types";
import { useSketchStore } from "@/modules/dashboard/sketch/store/Sketch.store";
import Button from "st/components/Button";
import { IconLinkRoundAngle, IconPills2, IconPulse } from "icons";
import FormAccordion from "st/components/Accordion/FormAccordion";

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
    if (!selectedItem) return;
    updateItem(selectedItem.id, (current) => ({
      ...current,
      stroke: {
        color: "none",
        width: 0,
        type: "miter",
        position: "center",
        ...current.stroke,
        ...changes,
      },
    }));
  };

  const strokeSizeOptions = STROKE_SIZES.map((size) => ({
    id: size,
    label: size.toString(),
  }));

  return (
    <FormAccordion
      title="رنگ و ظاهر"
      defaultOpen={true}
      className="bg-surface-defaultWhite p-8x! gap-0! rounded-none border-0"
    >
      <div className="gap-16x p-16x flex flex-col ">
        <div className="gap-16x grid grid-cols-2">
          {/* عرض حاشیه*/}
          <Combobox
            label="ضخامت حاشیه"
            items={strokeSizeOptions}
            labelClassName="text-font-neutral"
            // hasClear={true}

            // isDisabled={!selectedItem}
            value={
              strokeSizeOptions.find(
                (option) => Number(option.id) === selectedItem?.stroke?.width,
              ) ?? null
            }
            onChange={(option) => {
              if (!option) {
                updateStroke({ width: 0, color: "none" });
                return;
              }

              const width = Number(option.id);
              const color =
                selectedItem?.stroke?.color === "none"
                  ? "#111"
                  : selectedItem?.stroke?.color;
              if (!Number.isFinite(width) || width < 0) {
                return;
              }
              updateStroke({ width, color });
            }}
          />
          {/* رنگ حاشیه */}
          {selectedItem?.stroke?.width > 0 && (
            <Combobox
              label="رنگ حاشیه"
              labelClassName="text-font-neutral"
              items={colorOptions}
              colorOnly
              // hasClear={false}
              isDisabled={!selectedItem}
              value={
                colorOptions.find(
                  (option) => option.id === selectedItem?.stroke?.color,
                ) ?? null
              }
              onChange={(option) => {
                if (!option) {
                  const width = Math.max(selectedItem?.stroke?.width ?? 0, 1);
                  updateStroke({
                    color: width > 0 ? "#111" : "none",
                  });
                  return;
                }

                updateStroke({
                  color: String(option.id),
                  width: Math.max(selectedItem?.stroke?.width ?? 0, 1),
                });
              }}
            />
          )}
          {/* موقعیت حاشیه*/}
          {selectedItem?.stroke?.width > 0 && (
            <Combobox
              label="موقعیت حاشیه"
              labelClassName="text-font-neutral"
              items={STROKE_POSITIONS}
              // hasClear={false}
              // isDisabled={!selectedItem}
              value={
                STROKE_POSITIONS.find(
                  (option) => option.id === selectedItem?.stroke?.position,
                ) ?? null
              }
              onChange={(option) => {
                if (!option) {
                  updateStroke({ position: "outside" });
                  return;
                }

                const position = option.id;

                updateStroke({
                  position: String(position) as Stroke["position"],
                });
              }}
            />
          )}
          <div className="gap-8x col-span-2 flex flex-col">
            {/* مدل حاشیه*/}
            {selectedItem?.type !== "circle" &&
              selectedItem?.type !== "ellipse" &&
              selectedItem?.stroke?.width > 0 && (
                <Combobox
                  label="گوشه حاشیه"
                  labelClassName="text-font-neutral"
                  items={STROKE_TYPES}
                  // hasClear={false}
                  // isDisabled={!selectedItem}
                  value={
                    STROKE_TYPES.find(
                      (option) => option.id === selectedItem?.stroke?.type,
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
                />
              )}
            <Button variant="outlined" size="lg" iconLeft={<IconPulse />}>
              تبدیل حاشیه به شکل
            </Button>
          </div>
        </div>

        <div className="gap-8x flex flex-col">
          <Button
            size="lg"
            iconLeft={
              <IconLinkRoundAngle width={24} height={24} viewBox="0 0 24 24" />
            }
          >
            جوش دادن
          </Button>
          <p className="caption-sm text-font-neutral">
            شکل‌های انتخاب‌شده را به یک منحنی و شکل واحد تبدیل می‌کند.
          </p>
        </div>
        <div className="gap-8x flex flex-col">
          <Button size="lg" iconLeft={<IconPills2 />}>
            جدا کردن اجزا
          </Button>
          <p className="caption-sm text-font-neutral">
            قبل از جدا کردن حروف، قسمت‌های بدنهٔ حروفی که روی هم افتاده‌اند به
            هم متصل می‌شوند؛ اما نقطه‌ها جدا باقی می‌مانند.
          </p>
        </div>
      </div>
    </FormAccordion>
  );
};

export default SketchAppearanceSettings;
