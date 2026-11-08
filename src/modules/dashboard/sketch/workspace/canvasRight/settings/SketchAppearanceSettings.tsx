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
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import { isAppearanceEditable } from "@/modules/dashboard/sketch/operations/set-item-appearance/definition";
import { applyAppearance, getSharedColor, readFill } from "../appearanceModel";
import type { Stroke } from "@/modules/dashboard/sketch/domain/documents/appearance";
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

const NO_COLOR_ID = "none";

/** Explicit "no color" option; maps to null in the model. */
const noColorOption: ComboOption = { id: NO_COLOR_ID, label: "بدون رنگ" };

const fillOptions: ComboOption[] = [noColorOption, ...colorOptions];

const noop = () => {};

/** Combobox option for a model color (null => "no color"). */
export function colorToOption(color: string | null): ComboOption {
  if (color === null) return noColorOption;
  const key = color.toLowerCase();
  return (
    colorOptions.find((option) => String(option.id).toLowerCase() === key) ?? {
      id: color,
      label: color,
      color,
    }
  );
}

/** Combobox onChange value -> model color (clear / "no color" => null). */
export function optionToColor(option: ComboOption | null): string | null {
  if (!option || option.id === NO_COLOR_ID) return null;
  return String(option.id);
}

export const STROKE_WIDTH_UNIT_LABEL = "px";

/** Width option shown for a stroke (document px). */
export function strokeWidthOption(stroke: Stroke | null): ComboOption | null {
  if (!stroke) return null;
  if (stroke.mode === "hairline") return { id: "hairline", label: "خط مویی" };
  return (
    strokeSizeOptions.find((option) => Number(option.id) === stroke.width) ?? {
      id: stroke.width,
      label: String(stroke.width),
    }
  );
}

/** Selected width option (px) -> payload value; null for clear. */
export function optionToStrokeWidth(option: ComboOption | null): number | null {
  if (!option) return null;
  const value = Number(option.id);
  return Number.isFinite(value) && value > 0 ? value : null;
}

type Props = {
  session: SketchSession;
  item: SketchItem;
};

/**
 * Appearance of the selected item (new document model).
 * Edits go through the "set-item-appearance" operation (stage 38-R-4)
 * for rectangle / ellipse / polygon / star only.
 */
const SketchAppearanceSettings = ({ session, item }: Props) => {
  const stroke = "stroke" in item ? item.stroke : null;
  const hasStroke = stroke !== null && stroke.width > 0;
  const editable = isAppearanceEditable(item);
  const fill = getSharedColor([item], [item.id], readFill);

  return (
    <FormAccordion
      title="رنگ و ظاهر"
      defaultOpen={true}
      className="bg-surface-defaultWhite p-8x! gap-0! rounded-none border-0"
    >
      <div className="gap-16x p-16x flex flex-col ">
        <div className="gap-16x grid grid-cols-2">
          {/* رنگ داخلی */}
          {fill !== undefined && fill !== "mixed" && (
            <Combobox
              label="رنگ داخلی"
              labelClassName="text-font-neutral"
              items={fillOptions}
              colorOnly
              isDisabled={!editable}
              value={colorToOption(fill)}
              onChange={(option) => {
                applyAppearance(session, [item.id], {
                  target: "fill",
                  value: optionToColor(option),
                });
              }}
              className="col-span-2"
            />
          )}
          {/* عرض حاشیه (document px, see STROKE_WIDTH_UNIT_LABEL) */}
          <Combobox
            label={`ضخامت حاشیه (${STROKE_WIDTH_UNIT_LABEL})`}
            items={strokeSizeOptions}
            labelClassName="text-font-neutral"
            isDisabled={!editable || stroke === null}
            // hasClear={false}
            value={strokeWidthOption(stroke)}
            onChange={(option) => {
              // Clearing is not a removal; only explicit sizes apply.
              const width = optionToStrokeWidth(option);
              if (width === null) return;
              applyAppearance(session, [item.id], {
                target: "stroke-width",
                value: width,
              });
            }}
          />
          {/* رنگ حاشیه (null => remove stroke) */}
          {(hasStroke || editable) && (
            <Combobox
              label="رنگ حاشیه"
              labelClassName="text-font-neutral"
              items={fillOptions}
              colorOnly
              isDisabled={!editable}
              value={colorToOption(stroke ? stroke.color : null)}
              onChange={(option) => {
                applyAppearance(session, [item.id], {
                  target: "stroke-color",
                  value: optionToColor(option),
                });
              }}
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
                isDisabled={!editable}
                hasClear={false}
                value={
                  STROKE_TYPES.find((option) => option.id === stroke.join) ??
                  null
                }
                onChange={(option) => {
                  const join = option?.id;
                  if (
                    join !== "miter" &&
                    join !== "round" &&
                    join !== "bevel"
                  ) {
                    return;
                  }
                  applyAppearance(session, [item.id], {
                    target: "stroke-join",
                    value: join,
                  });
                }}
              />
            )}
            {stroke && (
              <p className="caption-sm text-font-neutral">
                {`حالت: ${stroke.mode === "hairline" ? "خط مویی" : "عادی"} · Miter: ${stroke.miterLimit} · مقیاس با شیء: ${stroke.scaleWithObject ? "بله" : "خیر"}`}
              </p>
            )}
            <p className="caption-sm text-font-neutral">
              موقعیت حاشیه، Miter، مقیاس با شیء و تبدیل حاشیه فعلاً فقط‌خواندنی
              هستند.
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
