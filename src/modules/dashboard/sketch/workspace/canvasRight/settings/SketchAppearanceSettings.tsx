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
import type { SketchItem } from "@/modules/dashboard/sketch/domain/documents";
import Button from "st/components/Button";
import { IconLinkRoundAngle, IconPills2, IconPulse } from "icons";
import FormAccordion from "st/components/Accordion/FormAccordion";

const colorOptions: ComboOption[] = COLORS.map((hex) => ({
  id: hex,
  label: hex,
  color: hex,
}));

const strokeSizeOptions: ComboOption[] = STROKE_SIZES.map((size) => ({
  id: size,
  label: size.toString(),
}));

const noop = () => {};

type Props = {
  item: SketchItem;
};

/**
 * Read-only view of the new appearance model (stage 38-R-3).
 * Editing is disabled until 38-R-4; nothing writes to any store.
 */
const SketchAppearanceSettings = ({ item }: Props) => {
  const stroke = "stroke" in item ? item.stroke : null;
  const hasStroke = stroke !== null && stroke.width > 0;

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
            isDisabled
            value={
              strokeSizeOptions.find(
                (option) => Number(option.id) === stroke?.width,
              ) ??
              (stroke
                ? { id: stroke.width, label: String(stroke.width) }
                : null)
            }
            onChange={noop}
          />
          {/* رنگ حاشیه */}
          {hasStroke && (
            <Combobox
              label="رنگ حاشیه"
              labelClassName="text-font-neutral"
              items={colorOptions}
              colorOnly
              isDisabled
              value={
                colorOptions.find((option) => option.id === stroke.color) ?? {
                  id: stroke.color,
                  label: stroke.color,
                  color: stroke.color,
                }
              }
              onChange={noop}
            />
          )}
          {/* موقعیت حاشیه*/}
          {hasStroke && (
            <Combobox
              label="موقعیت حاشیه"
              labelClassName="text-font-neutral"
              items={STROKE_POSITIONS}
              isDisabled
              value={
                STROKE_POSITIONS.find(
                  (option) => option.id === stroke.position,
                ) ?? null
              }
              onChange={noop}
            />
          )}
          <div className="gap-8x col-span-2 flex flex-col">
            {/* گوشه حاشیه (stroke.join) */}
            {item.type !== "ellipse" && hasStroke && (
              <Combobox
                label="گوشه حاشیه"
                labelClassName="text-font-neutral"
                items={STROKE_TYPES}
                isDisabled
                value={
                  STROKE_TYPES.find((option) => option.id === stroke.join) ??
                  null
                }
                onChange={noop}
              />
            )}
            {stroke && (
              <p className="caption-sm text-font-neutral">
                {`حالت: ${stroke.mode === "hairline" ? "خط مویی" : "عادی"} · Miter: ${stroke.miterLimit} · مقیاس با شیء: ${stroke.scaleWithObject ? "بله" : "خیر"}`}
              </p>
            )}
            <p className="caption-sm text-font-neutral">
              ویرایش رنگ و ظاهر در مرحله بعد فعال می‌شود.
            </p>
            <Button
              variant="outlined"
              size="lg"
              iconLeft={<IconPulse />}
              isDisabled
            >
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
            isDisabled
          >
            جوش دادن
          </Button>
          <p className="caption-sm text-font-neutral">
            شکل‌های انتخاب‌شده را به یک منحنی و شکل واحد تبدیل می‌کند.
          </p>
        </div>
        <div className="gap-8x flex flex-col">
          <Button size="lg" iconLeft={<IconPills2 />} isDisabled>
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
