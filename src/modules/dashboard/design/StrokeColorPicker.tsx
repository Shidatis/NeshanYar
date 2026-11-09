"use client";

/* eslint-disable react-hooks/set-state-in-effect -- DesignNext verbatim; NeshanYar lint adaptation only */

import { useCallback, useEffect, useState } from "react";
import {
  ColorSwatch,
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  type Color,
} from "react-aria-components";

import { defaultColors } from "./colors";

const DEFAULT_COLOR = "#000000";
const SYNC_EVENT = "design-color-sync";

export type DesignColorKind = "fill" | "stroke";

export type DesignColorPickerProps = {
  inputId?: string;
  spectrumId?: string;
  kind?: DesignColorKind;
  ariaLabel?: string;
};

function normalizeHex(value: string | null | undefined) {
  if (!value) {
    return DEFAULT_COLOR;
  }
  let trimmed = value.trim();
  if (!trimmed.startsWith("#")) {
    trimmed = `#${trimmed}`;
  }
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return trimmed.toLowerCase();
  }
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    return (
      "#" +
      trimmed[1] +
      trimmed[1] +
      trimmed[2] +
      trimmed[2] +
      trimmed[3] +
      trimmed[3]
    ).toLowerCase();
  }
  return DEFAULT_COLOR;
}

function applyToHiddenInput(inputId: string, hex: string) {
  const input = document.getElementById(inputId) as HTMLInputElement | null;
  if (!input) {
    return;
  }
  if (normalizeHex(input.value) === hex) {
    return;
  }
  input.value = hex;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

export function DesignColorPicker({
  inputId = "designStrokeColor",
  spectrumId = "designStrokeSpectrum",
  kind = "stroke",
  ariaLabel = "طیف رنگ حاشیه",
}: DesignColorPickerProps) {
  const [hex, setHex] = useState(DEFAULT_COLOR);

  const commitColor = useCallback(
    (nextHex: string) => {
      const normalized = normalizeHex(nextHex);
      setHex(normalized);
      applyToHiddenInput(inputId, normalized);
    },
    [inputId],
  );

  useEffect(() => {
    const input = document.getElementById(inputId) as HTMLInputElement | null;
    if (!input) {
      return;
    }

    const initial = normalizeHex(input.value || DEFAULT_COLOR);
    setHex(initial);

    const onSync = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      const next = normalizeHex(typeof detail === "string" ? detail : input.value);
      setHex(next);
    };

    input.addEventListener(SYNC_EVENT, onSync as EventListener);
    return () => {
      input.removeEventListener(SYNC_EVENT, onSync as EventListener);
    };
  }, [inputId]);

  return (
    <div
      id={spectrumId}
      className="design-spectrum design-spectrum-aria"
      data-spectrum={kind}
      aria-label={ariaLabel}
    >
      <ColorSwatchPicker
        className="design-swatch-picker"
        value={hex}
        aria-label={ariaLabel}
        onChange={(color: Color) => {
          commitColor(color.toString("hex"));
        }}
      >
        {defaultColors.map((color) => (
          <ColorSwatchPickerItem key={color} color={color} className="design-swatch-item">
            <ColorSwatch
              className="design-swatch"
              style={({ color: swatchColor }) => ({
                background: `linear-gradient(${swatchColor}, ${swatchColor}), repeating-conic-gradient(#CCC 0% 25%, white 0% 50%) 50% / 12px 12px`,
              })}
            />
          </ColorSwatchPickerItem>
        ))}
      </ColorSwatchPicker>
    </div>
  );
}

/** Stroke-configured alias kept for existing imports. */
export function StrokeColorPicker() {
  return (
    <DesignColorPicker
      inputId="designStrokeColor"
      spectrumId="designStrokeSpectrum"
      kind="stroke"
      ariaLabel="طیف رنگ حاشیه"
    />
  );
}
