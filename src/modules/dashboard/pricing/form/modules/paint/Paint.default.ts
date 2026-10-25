import type { PaintFormValues } from "./Paint.types";

export const getPaintDefaults = (): PaintFormValues => ({
  enabled: false,
  color: null,
});