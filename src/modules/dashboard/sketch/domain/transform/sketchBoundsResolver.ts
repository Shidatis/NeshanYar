import { parametricVertexProviders } from "@/modules/dashboard/sketch/domain/shapes";

import { createShapeBoundsResolver } from "./shapeBoundsResolver";

export const resolveSketchGeometryBounds = createShapeBoundsResolver(
  parametricVertexProviders,
);
