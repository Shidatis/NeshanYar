"use client";

import { useRef, useState } from "react";
import TextInput from "st/components/Form/TextInput";
import type { DisplayUnit } from "../../../domain/documents";
import {
  formatStrokeWidth,
  committedStrokeWidth,
  MIN_STROKE_WIDTH_PX,
} from "../../../domain/documents/strokeWidthUnits";
import { p2e } from "st/utils/parser";

export default function StrokeWidthInput({
  unit,
  value,
  isDisabled,
  onChange,
}: {
  unit: DisplayUnit;
  value: number | null;
  isDisabled: boolean;
  onChange: (value: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const cancelled = useRef(false);
  const displayed = value === null ? "" : formatStrokeWidth(value, unit);
  const commit = () => {
    if (!cancelled.current && draft !== null) {
      const text = p2e(draft).trim().replace(/٫|,/g, ".");
      const number = Number(text);
      if (
        text &&
        Number.isFinite(number) &&
        number > 0 &&
        number !== Number(displayed)
      ) {
        const width = committedStrokeWidth(number, unit);
        if (width !== null && width !== value) onChange(width);
      }
    }
    cancelled.current = false;
    setDraft(null);
  };
  return (
    <TextInput
      label={`ضخامت حاشیه (${unit})`}
      value={draft ?? displayed}
      onChange={(value) => setDraft(value ?? "")}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          event.currentTarget.blur();
        }
        if (event.key === "Escape") {
          cancelled.current = true;
          event.currentTarget.blur();
        }
      }}
      min={Number(formatStrokeWidth(MIN_STROKE_WIDTH_PX, unit))}
      Left={<p>{unit}</p>}
      isDisabled={isDisabled}
      placeholder="ضخامت حاشیه"
      hasDecimal
    />
  );
}
