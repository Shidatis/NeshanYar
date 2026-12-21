"use client";

import { useWatch } from "react-hook-form";
import { formatPrice } from "st/utils/utils";
import { readAccountingNumber } from "./accountingNumbers";

export const rialToTomanLabel = (value: unknown) =>
  formatPrice(readAccountingNumber(value) ?? 0, "rial");

/** Equivalent Toman line under a Rial price input (sales invoice row pattern). */
export function RialTomanHint({ value }: { value: unknown }) {
  return (
    <p className="body-xs text-font-brand text-right">
      {rialToTomanLabel(value)}
    </p>
  );
}

/** Same hint, bound to an RForm field name. */
export function RFieldRialTomanHint({ name }: { name: string }) {
  const value = useWatch({ name });
  return <RialTomanHint value={value} />;
}
