
"use client";

import React, { useMemo } from "react";
import Combobox, { type ComboOption } from "../Combobox";
import { SKETCH_FONTS } from "@/modules/dashboard/sketch/constants/SketchFonts";

export interface FontFamilyComboboxProps {
  value?: string | null;
  onChange: (value: string) => void;
  onPreview?: (value: string | null) => void;
  label?: string;
  placeholder?: string;
  isDisabled?: boolean;
  className?: string;
}

export default function FontFamilyCombobox({
  value,
  onChange,
  onPreview,
  label = "فونت",
  placeholder = "انتخاب فونت",
  isDisabled = false,
  className,
}: FontFamilyComboboxProps) {
  const selectedValue = useMemo<ComboOption | null>(
    () =>
      SKETCH_FONTS.find(
        (option) => option.id === value
      ) ?? null,
    [value]
  );

  const handleChange = (option: ComboOption | null) => {
    console.log("CHANGE:", option?.id);
    if (!option) return;

    onChange(String(option.id));
  };

  const handlePreview = (option: ComboOption | null) => {
    console.log("PREVIEW:", option?.id);
    onPreview?.(
      option ? String(option.id) : null
    );
  };

  return (
    <Combobox
      items={SKETCH_FONTS}
      value={selectedValue}
      onChange={handleChange}
      onPreview={handlePreview}
      label={label}
      placeholder={placeholder}
      isDisabled={isDisabled}
      className={className}
      canSearch
      hasClear={false}
    />
  );
}
