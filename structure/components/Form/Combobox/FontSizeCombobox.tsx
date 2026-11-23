"use client";

import React, { useMemo } from "react";
import Combobox, { type ComboOption } from "./Combobox";
import { FONT_SIZES } from "@/constants/constants";

const MIN_FONT_SIZE = 2;
const MAX_FONT_SIZE = 1000;

export interface FontSizeComboboxProps {
  value?: number | null;
  onChange: (value: number | null) => void;
  onPreview?: (value: number | null) => void;
  label?: string;
  placeholder?: string;
  isDisabled?: boolean;
  className?: string;
  min?: number;
  max?: number;
  /** Decimals kept for a typed size (default 0 = whole numbers, as before). */
  decimals?: number;
}

// Convert Persian and Arabic digits to English
const normalizeDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632))
    .replace(/[٫,]/g, ".");

// Validate custom font size: out-of-range / invalid input is rejected
// (null), never clamped to min / max.
const parseFontSize = (
  input: string,
  min: number,
  max: number,
  decimals = 0,
): ComboOption | null => {
  const normalized = normalizeDigits(input.trim());
  if (!/^\d+(\.\d+)?$/.test(normalized)) return null;
  const factor = 10 ** Math.max(0, Math.floor(decimals));
  const size = Math.round(Number(normalized) * factor) / factor;
  if (!Number.isFinite(size) || size <= 0 || size < min || size > max) {
    return null;
  }
  return { id: size, label: String(size) };
};

export default function FontSizeCombobox({
  value,
  onChange,
  onPreview,
  label = "اندازه فونت",
  placeholder = "اندازه فونت",
  isDisabled = false,
  className,
  min = MIN_FONT_SIZE,
  max = MAX_FONT_SIZE,
  decimals = 0,
}: FontSizeComboboxProps) {
  const items = useMemo<ComboOption[]>(
    () =>
      FONT_SIZES.map((size) => ({
        id: size,
        label: String(size),
      })),
    [],
  );

  const selectedValue = useMemo<ComboOption | null>(
    () =>
      value != null
        ? {
            id: value,
            label: String(value),
          }
        : null,
    [value],
  );

  const handleChange = (option: ComboOption | null) => {
    if (!option) {
      onChange(null);
      return;
    }

    const size = Number(option.id);

    if (Number.isFinite(size)) {
      onChange(size);
    }
  };

  const handlePreview = (option: ComboOption | null) => {
    onPreview?.(option ? Number(option.id) : null);
  };

  return (
    <Combobox
      items={items}
      value={selectedValue}
      onChange={handleChange}
      onPreview={handlePreview}
      label={label}
      placeholder={placeholder}
      isDisabled={isDisabled}
      className={className}
      allowCustomValue
      parseCustomValue={(input) =>
        parseFontSize(
          input,
          min ?? MIN_FONT_SIZE,
          max ?? MAX_FONT_SIZE,
          decimals,
        )
      }
      canSearch={false}
      Left={<span className="text-font-neutral">pt</span>}
      hasClear={false}
    />
  );
}
