
import type { EdgeFormValues } from "./Edge.types";

export const getEdgeDefaults = (): EdgeFormValues => ({
  brandName: null,
  edgeColor: null,
  secondEdgeColor: null,
  edgeThickness: null,
  edgeSize: null,
  enablePunch: false,
  punchId: null,
});
