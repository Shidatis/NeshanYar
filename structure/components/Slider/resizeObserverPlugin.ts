import type { KeenSliderPlugin } from "keen-slider/react";

export const resizeObserverPlugin: KeenSliderPlugin = (slider) => {
  const observer = new ResizeObserver(() => slider.update());
  slider.on("created", () => observer.observe(slider.container));
  slider.on("destroyed", () => observer.disconnect());
};
