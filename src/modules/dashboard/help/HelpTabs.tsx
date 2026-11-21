"use client";

import HelpVideoPlayerModal from "@/components/modals/HelpVideoPlayerModal";
import { StepTransition } from "@/modules/auth/StepTransition";
import Image from "next/image";
import React, { useMemo, useState } from "react";
import type { Key } from "react-aria-components";
import { useKeenSlider } from "keen-slider/react";
import "keen-slider/keen-slider.min.css";
import { IconPlay } from "icons";
import { resizeObserverPlugin } from "st/components/Slider/resizeObserverPlugin";
import RSegmentedTabs from "st/components/Tab/RSegmentedTabs";
import { useModalRef } from "st/hooks/ModalRef";
import { cn } from "st/utils/utils";
import { HELP_TABS, HELP_TUTORIALS } from "./helpData";
import type { HelpTutorial } from "./help.types";

const TutorialCard = ({
  tutorial,
  onSelect,
}: {
  tutorial: HelpTutorial;
  onSelect: (tutorial: HelpTutorial) => void;
}) => (
  <article
    role="button"
    tabIndex={0}
    onClick={() => onSelect(tutorial)}
    onKeyDown={(event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onSelect(tutorial);
      }
    }}
    className="gap-12x group flex h-full cursor-pointer flex-col"
  >
    <div className="rounded-12r relative aspect-204/250 w-full overflow-hidden">
      <Image
        src={tutorial.imageSrc}
        alt={tutorial.imageAlt}
        fill
        className="object-cover transition-transform duration-200 group-hover:scale-[1.07] "
        sizes="(max-width: 768px) 70vw, (max-width: 1280px) 30vw, 18vw"
      />
      <div className="absolute inset-0 flex items-center justify-center bg-black/40">
        <div className="bg-surface-defaultWhite p-8x motion rounded-full duration-200 ease-in group-hover:scale-[1.25]">
          <IconPlay />
        </div>
      </div>
      <span className="body-md text-font-inverse absolute bottom-3 left-3 drop-shadow">
        {tutorial.duration}
      </span>
    </div>
    <div className="gap-8x flex flex-col text-start">
      <h6 className="heading-b6 text-font-default line-clamp-2">
        {tutorial.title}
      </h6>
      <p className="body-base text-font-neutral">
        {tutorial.typeLabel}
        <span className="mx-4x" aria-hidden>
          -
        </span>
        {tutorial.categoryLabel}
      </p>
    </div>
  </article>
);

const syncSliderState = (
  slider: { track: { details: { rel: number; maxIdx: number } } },
  setCurrentPage: (page: number) => void,
  setDotCount: (count: number) => void,
) => {
  setCurrentPage(slider.track.details.rel);
  setDotCount(slider.track.details.maxIdx + 1);
};

const TutorialsSlider = ({
  items,
  onSelect,
}: {
  items: HelpTutorial[];
  onSelect: (tutorial: HelpTutorial) => void;
}) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [dotCount, setDotCount] = useState(1);
  const [sliderRef, instanceRef] = useKeenSlider<HTMLDivElement>(
    {
      rtl: true,
      slides: { perView: 1.35, spacing: 16 },
      breakpoints: {
        "(min-width: 640px)": {
          slides: { perView: 2.4, spacing: 16 },
        },
        "(min-width: 1024px)": {
          slides: { perView: 3.6, spacing: 16 },
        },
        "(min-width: 1280px)": {
          slides: { perView: 5.2, spacing: 16 },
        },
      },
      slideChanged: (slider) =>
        syncSliderState(slider, setCurrentPage, setDotCount),
      created: (slider) => syncSliderState(slider, setCurrentPage, setDotCount),
      updated: (slider) => syncSliderState(slider, setCurrentPage, setDotCount),
    },
    [resizeObserverPlugin],
  );

  if (items.length === 0) {
    return (
      <p className="body-base text-font-neutral py-32x text-center">
        آموزشی در این دسته وجود ندارد.
      </p>
    );
  }

  return (
    <div className="gap-16x flex w-full flex-col items-center">
      <div ref={sliderRef} dir="rtl" className="keen-slider w-full">
        {items.map((tutorial) => (
          <div key={tutorial.id} className="keen-slider__slide min-w-0">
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

const HelpTabs = () => {
  const [tab, setTab] = useState<Key>("all");
  const playerRef = useModalRef();

  const tutorials = useMemo(() => {
    if (tab === "all") return HELP_TUTORIALS;
    return HELP_TUTORIALS.filter((item) => item.categoryId === tab);
  }, [tab]);

  const openTutorial = (tutorial: HelpTutorial) => {
    playerRef.current.open({
      tutorialId: tutorial.id,
      playlist: tutorials,
    });
  };

  return (
    <div className="gap-24x flex w-full min-w-0 flex-col">
      <RSegmentedTabs
        ariaLabel="دسته‌بندی آموزش‌ها"
        items={HELP_TABS}
        value={tab}
        onSelectChange={setTab}
        indicator
        className="min-w-0"
        tabListClassName="bg-surface-default p-8x gap-8x! no-scrollbar w-full min-w-0 flex-row! flex-nowrap! overflow-x-auto rounded-12r!"
        indicatorClassName="bg-primary-600 rounded-8r! border-0 shadow-none"
        tabClassName="body-base text-font-default px-16x py-8x flex-none 2xl:flex-1 rounded-8r! border-0 whitespace-nowrap hover:bg-transparent hover:text-font-brand data-[selected=true]:text-font-inverse data-[selected=true]:shadow-none data-[selected=true]:hover:text-font-inverse"
      />
      <StepTransition stepKey={tab}>
        <TutorialsSlider
          key={String(tab)}
          items={tutorials}
          onSelect={openTutorial}
        />
      </StepTransition>
      <HelpVideoPlayerModal ref={playerRef} />
    </div>
  );
};

export default HelpTabs;
