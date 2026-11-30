"use client";

import { useRef, useState } from "react";
import TextInput from "st/components/Form/TextInput";
import {
  fromDocumentUnit,
  toDocumentUnit,
} from "@/modules/dashboard/sketch/domain/documents";
import { p2e } from "st/utils/parser";

export default function StrokeWidthInput({
  value,
  isDisabled,
  onChange,
}: {
  value: number | null;
  isDisabled: boolean;
  onChange: (value: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const cancelled = useRef(false);
  const displayed =
    value === null
      ? ""
      : String(Number(fromDocumentUnit(value, "cm").toFixed(6)));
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
        onChange(toDocumentUnit(number, "cm"));
      }
    }
    cancelled.current = false;
    setDraft(null);
  };
  return (
    <TextInput
      label="ضخامت حاشیه (cm)"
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
      Left={<p>cm</p>}
      isDisabled={isDisabled}
      placeholder="ضخامت به سانتی‌متر"
      hasDecimal
    />
  );
}
