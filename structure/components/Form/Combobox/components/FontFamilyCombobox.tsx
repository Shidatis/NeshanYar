
"use client";

import React, { useMemo } from "react";
import Combobox, { type ComboOption } from "../Combobox";
import { SKETCH_FONTS } from "@/modules/dashboard/sketch/constants/SketchFonts";

export interface FontFamilyComboboxProps {
  value?: string | null;
  customFamilies?: readonly string[];
  onChange: (value: string | null) => void;
  onPreview?: (value: string | null) => void;
  label?: string;
  placeholder?: string;
  isDisabled?: boolean;
  className?: string;
}

export default function FontFamilyCombobox({
  value,
  customFamilies,
  onChange,
  onPreview,
  label = "فونت",
  placeholder = "انتخاب فونت",
  isDisabled = false,
  className,
}: FontFamilyComboboxProps) {
  const items = useMemo(() => [
    ...SKETCH_FONTS,
    ...(customFamilies ?? []).filter((family) => !SKETCH_FONTS.some((f) => f.id === family))
      .map((family) => ({ id: family, label: family })),
  ], [customFamilies]);
  const selectedValue = useMemo<ComboOption | null>(
    () =>
      items.find(
        (option) => option.id === value
      ) ?? null,
    [value, items]
  );

  const handleChange = (option: ComboOption | null) => {
    onChange(option ? String(option.id) : null);
  };

  const handlePreview = (option: ComboOption | null) => {

    onPreview?.(
      option ? String(option.id) : null
    );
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
      canSearch
    />
  );
}
