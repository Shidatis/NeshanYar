"use client";

import React, { useMemo } from "react";

import Combobox, { type ComboOption } from "./Combobox";

import {
  formatStrokeWidth,
  strokeWidthToDocument,
  type DisplayUnit,
} from "@/modules/dashboard/sketch/domain/documents";
import { STROKE_SIZES } from "@/constants/constants";

export interface StrokeWidthComboboxProps {
  value?: number | null; // Internal px
  onChange: (widthPx: number) => void;
  displayUnit: DisplayUnit;
  label?: string;
  placeholder?: string;
  isDisabled?: boolean;
  className?: string;
  suggestedWidths?: number[];
  mode: "hairline" | "normal";
  onHairlineChange: () => void;
}

const normalizeDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632))
    .replace(/[٫,]/g, ".");

const parseStrokeWidth = (input: string): ComboOption | null => {
  const normalized = normalizeDigits(input.trim());

  if (!/^\d+(?:\.\d+)?$/.test(normalized)) {
    return null;
  }

  const width = Number(normalized);

  if (!Number.isFinite(width) || width <= 0) {
    return null;
  }

  return {
    id: width,
    label: String(width),
  };
};

export default function StrokeWidthCombobox({
  value,
  onChange,
  displayUnit,
  label = "ضخامت حاشیه",
  placeholder = "ضخامت حاشیه",
  isDisabled = false,
  className,
  suggestedWidths = STROKE_SIZES,
  mode,
  onHairlineChange,
}: StrokeWidthComboboxProps) {
  const items = useMemo<ComboOption[]>(
    () => [
      { id: "hairline", label: "خط مویی" },
      ...suggestedWidths.map((width) => ({
        id: width,
        label: String(width),
      })),
    ],
    [suggestedWidths],
  );

  const selectedValue = useMemo<ComboOption | null>(() => {
    if (mode === "hairline") {
      return { id: "hairline", label: "خط مویی" };
    }

    if (value == null || !Number.isFinite(value)) {
      return null;
    }

    const displayed = formatStrokeWidth(value, displayUnit);

    return {
      id: Number(displayed),
      label: displayed,
    };
  }, [mode, value, displayUnit]);

  const handleChange = (option: ComboOption | null) => {
    if (!option) return;

    if (option.id === "hairline") {
      if (mode !== "hairline") {
        onHairlineChange();
      }
      return;
    }

    const width = Number(option.id);

    if (!Number.isFinite(width) || width <= 0) return;

    const widthPx = strokeWidthToDocument(width, displayUnit);
    if (widthPx === null) return;

    if (
      mode === "normal" &&
      value != null &&
      Math.abs(widthPx - value) <= 1e-10 * Math.max(1, Math.abs(value))
    ) {
      return;
    }

    onChange(widthPx);
  };

  return (
    <Combobox
      items={items}
      value={selectedValue}
      onChange={handleChange}
      label={label}
      placeholder={placeholder}
      isDisabled={isDisabled}
      className={className}
      allowCustomValue
      parseCustomValue={parseStrokeWidth}
      canSearch={false}
      hasClear={false}
      Left={
        mode !== "hairline" ? (
          <span className="text-font-neutral">{displayUnit}</span>
        ) : (
          <></>
        )
      }
    />
  );
}
