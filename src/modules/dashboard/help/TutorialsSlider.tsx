"use client";

import { useState } from "react";
import { useKeenSlider } from "keen-slider/react";
import "keen-slider/keen-slider.min.css";
import { resizeObserverPlugin } from "st/components/Slider/resizeObserverPlugin";
import { cn } from "st/utils/utils";
import type { HelpTutorial } from "./help.types";
import TutorialCard from "./TutorialCard";
import TutorialsEmpty from "./TutorialsEmpty";
import {
  TUTORIAL_SLIDE_PER_VIEW,
  TUTORIAL_SLIDE_SIZE_CLASS,
  TUTORIAL_SLIDE_SPACING_PX,
} from "./tutorials.layout";

type TutorialsSliderProps = {
  items: HelpTutorial[];
  onSelect: (tutorial: HelpTutorial) => void;
};

const syncSliderState = (
  slider: { track: { details: { rel: number; maxIdx: number } } },
  setCurrentPage: (page: number) => void,
  setDotCount: (count: number) => void,
) => {
  setCurrentPage(slider.track.details.rel);
  setDotCount(slider.track.details.maxIdx + 1);
};

const TutorialsSlider = ({ items, onSelect }: TutorialsSliderProps) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [dotCount, setDotCount] = useState(1);
  const [sliderReady, setSliderReady] = useState(false);
  const [sliderRef, instanceRef] = useKeenSlider<HTMLDivElement>(
    {
      rtl: true,
      slides: {
        perView: TUTORIAL_SLIDE_PER_VIEW.base,
        spacing: TUTORIAL_SLIDE_SPACING_PX,
      },
      breakpoints: {
        "(min-width: 640px)": {
          slides: {
            perView: TUTORIAL_SLIDE_PER_VIEW.sm,
            spacing: TUTORIAL_SLIDE_SPACING_PX,
          },
        },
        "(min-width: 1024px)": {
          slides: {
            perView: TUTORIAL_SLIDE_PER_VIEW.lg,
            spacing: TUTORIAL_SLIDE_SPACING_PX,
          },
        },
        "(min-width: 1280px)": {
          slides: {
            perView: TUTORIAL_SLIDE_PER_VIEW.xl,
            spacing: TUTORIAL_SLIDE_SPACING_PX,
          },
        },
      },
      slideChanged: (slider) =>
        syncSliderState(slider, setCurrentPage, setDotCount),
      created: (slider) => {
        syncSliderState(slider, setCurrentPage, setDotCount);
        setSliderReady(true);
      },
      updated: (slider) => syncSliderState(slider, setCurrentPage, setDotCount),
    },
    [resizeObserverPlugin],
  );

  if (items.length === 0) return <TutorialsEmpty />;

  return (
    <div className="gap-16x flex w-full flex-col items-center">
      <div ref={sliderRef} dir="rtl" className="keen-slider w-full">
        {items.map((tutorial) => (
          <div
            key={tutorial.id}
            className={cn(
              "keen-slider__slide min-w-0 overflow-hidden",
              !sliderReady && TUTORIAL_SLIDE_SIZE_CLASS,
            )}
          >
            <TutorialCard tutorial={tutorial} onSelect={onSelect} />
          </div>
        ))}
      </div>

      {dotCount > 1 ? (
        <div className="gap-8x flex items-center">
          {Array.from({ length: dotCount }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`اسلاید ${index + 1}`}
              aria-current={index === currentPage}
              onClick={() => instanceRef.current?.moveToIdx(index)}
              className={cn(
                "h-2 cursor-pointer rounded-full transition-all duration-300",
                index === currentPage
                  ? "bg-primary-500 w-6"
                  : "bg-surface-brandMuted w-2",
              )}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default TutorialsSlider;
