export const CARD_SURFACE =
  "group rounded-16r border-border-subtle from-surface-brandSubtle to-surface-defaultWhite hover:border-border-default focus-within:border-border-default relative overflow-hidden border bg-linear-to-b transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-md focus-within:-translate-y-1 focus-within:shadow-md active:translate-y-0";

export const CARD_SURFACE_OVERLAY =
  "from-surface-default via-surface-brandSubtle to-surface-defaultWhite pointer-events-none absolute inset-0 bg-linear-to-br opacity-0 transition-opacity duration-300 ease-in-out group-hover:opacity-100 group-focus-within:opacity-100";

/** Hover zoom for photo tiles (ProblemImage, FeatureImage). The wrapper needs `group overflow-hidden`. */
export const IMAGE_HOVER_ZOOM =
  "lg:transition-transform duration-300 ease-out lg:hover:shadow-sm lg:hover:scale-106 motion-reduce:transition-none";
