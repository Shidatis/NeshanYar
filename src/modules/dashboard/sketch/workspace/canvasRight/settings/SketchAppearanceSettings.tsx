"use client";
import { getAppearanceTargetIds } from "@/modules/dashboard/sketch/domain/groups/appearanceTargets";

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
import FormAccordion from "st/components/Accordion/FormAccordion";
import StrokeWidthInput from "./StrokeWidthInput";
import { formatStrokeWidth } from "../../../domain/documents/strokeWidthUnits";
import SketchWeldButton from "./SketchWeldButton";
import SketchBreakApartButton from "./SketchBreakApartButton";
import SketchConvertOutlineButton from "./SketchConvertOutlineButton";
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
  onActionComplete?: () => void;
};

/**
 * Appearance of the selected item (new document model).
 * Edits go through the "set-item-appearance" operation (stage 38-R-4)
 * for rectangle / ellipse / polygon / star only.
 */
const SketchAppearanceSettings = ({
  session,
  displayUnit,
  item,
  items,
  onActionComplete,
}: Props) => {
  const selected = items ?? (item ? [item] : []);
  const documentItems = session.documentStore.getState().getDocument().items;
  const targetIds = new Set(
    getAppearanceTargetIds(
      documentItems,
      selected.map((target) => target.id),
    ),
  );
  const targets = selected.some((target) => target.type === "group")
    ? documentItems.filter((target) => targetIds.has(target.id))
    : selected;

  const appearance = getMultiAppearance(targets);
  const ids = selected.map(target => target.id);

  const {
    editable,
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
      className="bg-surface-default p-8x! gap-0! rounded-none border-0"
    >
      <div className="gap-16x p-16x flex flex-col ">
        <div className="gap-16x grid grid-cols-2">
          <StrokeWidthInput
            key={displayUnit}
            unit={displayUnit}
            value={
              !mixedStrokeWidth && typeof strokeWidth === "number"
                ? strokeWidth
                : null
            }
            isDisabled={!editable || !hasStroke}
            onChange={(widthPx) => {
              applyAppearance(session, ids, {
                target: "stroke-width",
                value: widthPx,
              });
            }}
          />

          {mixedStrokeWidth && (
            <span className="caption-sm text-font-neutral">
              ضخامت‌های متفاوت {appearance.strokeWidths.map(w => formatStrokeWidth(w, displayUnit)).join("، ")} {displayUnit}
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
          <SketchConvertOutlineButton
            session={session}
            onActionComplete={onActionComplete}
          />
        </div>

        <div className="gap-8x flex flex-col">
          <SketchWeldButton
            session={session}
            onActionComplete={onActionComplete}
          />
          <p className="caption-sm text-font-neutral">
            شکل‌های انتخاب‌شده را به یک منحنی و شکل واحد تبدیل می‌کند.
          </p>
        </div>
        <div className="gap-8x flex flex-col">
          <SketchBreakApartButton
            session={session}
            onActionComplete={onActionComplete}
          />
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
