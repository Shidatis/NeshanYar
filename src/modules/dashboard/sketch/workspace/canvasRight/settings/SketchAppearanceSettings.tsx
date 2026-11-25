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
import type {
  DisplayUnit,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import {
  getMultiAppearance,
  MIXED,
} from "@/modules/dashboard/sketch/workspace/canvasRight/multiAppearanceModel";
import { applyAppearance } from "@/modules/dashboard/sketch/workspace/canvasRight/appearanceModel";
import type { Stroke } from "@/modules/dashboard/sketch/domain/documents/appearance";
import Button from "st/components/Button";
import { IconPills2, IconPulse } from "icons";
import FormAccordion from "st/components/Accordion/FormAccordion";
import StrokeWidthCombobox from "st/components/Form/Combobox/StrokeWidthCombobox";
import SketchWeldButton from "./SketchWeldButton";

const colorOptions: ComboOption[] = COLORS.map((hex) => ({
  id: hex,
  label: hex,
  color: hex,
}));

const strokeSizeOptions: ComboOption[] = STROKE_SIZES.map((size) => ({
  id: size,
  label: size.toString(),
}));

const strokePositionOptions: ComboOption[] = STROKE_POSITIONS.map(
  (position) => ({
    id: position.id,
    label: position.label,
  }),
);
const NO_COLOR_ID = "none";

/** Explicit "no color" option; maps to null in the model. */
const noColorOption: ComboOption = { id: NO_COLOR_ID, label: "بدون رنگ" };

const fillOptions: ComboOption[] = [noColorOption, ...colorOptions];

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
  item?: SketchItem;
  displayUnit: DisplayUnit;
  items?: readonly SketchItem[];
};

/**
 * Appearance of the selected item (new document model).
 * Edits go through the "set-item-appearance" operation (stage 38-R-4)
 * for rectangle / ellipse / polygon / star only.
 */
const SketchAppearanceSettings = ({
  session,
  item,
  items,
  displayUnit,
}: Props) => {
  const targets = items ?? (item ? [item] : []);

  const appearance = getMultiAppearance(targets);

  const {
    editable,
    ids,
    hasStroke,
    hasJoin,
    strokeColor,
    strokeWidth,
    strokeMode,
    strokePosition,
    strokeJoin,
  } = appearance;

  const mixedStrokeWidth = strokeWidth === MIXED || strokeMode === MIXED;

  return (
    <FormAccordion
      title="رنگ و ظاهر"
      defaultOpen={true}
      className="bg-surface-defaultWhite p-8x! gap-0! rounded-none border-0"
    >
      <div className="gap-16x p-16x flex flex-col ">
        <div className="gap-16x grid grid-cols-2">
          {/* عرض حاشیه (document px, see STROKE_WIDTH_UNIT_LABEL) */}
          <StrokeWidthCombobox
            value={
              !mixedStrokeWidth && typeof strokeWidth === "number"
                ? strokeWidth
                : null
            }
            mode={
              !mixedStrokeWidth && strokeMode === "hairline"
                ? "hairline"
                : "normal"
            }
            displayUnit={displayUnit}
            isDisabled={!editable || !hasStroke}
            onChange={(widthPx) => {
              applyAppearance(session, ids, {
                target: "stroke-width",
                value: widthPx,
              });
            }}
            onHairlineChange={() => {
              applyAppearance(session, ids, {
                target: "stroke-mode",
                value: "hairline",
              });
            }}
          />

          {mixedStrokeWidth && (
            <span className="caption-sm text-font-neutral">
              ضخامت‌های متفاوت
            </span>
          )}
          {/* رنگ حاشیه (null => remove stroke) */}
          {(hasStroke || editable) && (
            <Combobox
              label="رنگ حاشیه"
              labelClassName="text-font-neutral"
              items={fillOptions}
              colorOnly
              isDisabled={!editable}
              value={
                strokeColor === MIXED || strokeColor === undefined
                  ? null
                  : colorToOption(strokeColor)
              }
              onChange={(option) => {
                applyAppearance(session, ids, {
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
              items={strokePositionOptions}
              hasClear={false}
              isDisabled={!editable}
              value={
                strokePositionOptions.find(
                  (option) => option.id === strokePosition,
                ) ?? null
              }
              onChange={(option) => {
                const position = option?.id;

                if (position !== "inside" && position !== "outside") {
                  return;
                }

                applyAppearance(session, ids, {
                  target: "stroke-position",
                  value: position,
                });
              }}
            />
          )}
          <div className="gap-8x col-span-1 flex flex-col">
            {hasJoin && hasStroke && (
              <Combobox
                label="گوشه حاشیه"
                labelClassName="text-font-neutral"
                items={STROKE_TYPES}
                isDisabled={!editable}
                hasClear={false}
                value={
                  STROKE_TYPES.find((option) => option.id === strokeJoin) ??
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

                  applyAppearance(session, ids, {
                    target: "stroke-join",
                    value: join,
                  });
                }}
              />
            )}
          </div>
          <Button
            variant="outlined"
            size="lg"
            iconLeft={<IconPulse />}
            isDisabled
            className="col-span-2"
          >
            تبدیل حاشیه به شکل
          </Button>
        </div>

        <div className="gap-8x flex flex-col">
          <SketchWeldButton session={session} />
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
