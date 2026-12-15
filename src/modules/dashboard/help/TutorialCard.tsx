"use client";

import MediaThumb from "@/modules/admin/media/MediaThumb";
import { IconPlay } from "icons";
import type { HelpTutorial } from "./help.types";
import { TUTORIAL_CARD_THUMB_ASPECT_CLASS } from "./tutorials.layout";

type TutorialCardProps = {
  tutorial: HelpTutorial;
  onSelect: (tutorial: HelpTutorial) => void;
};

const TutorialCard = ({ tutorial, onSelect }: TutorialCardProps) => (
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
    className="border-border-subtle bg-surface-defaultWhite gap-12x rounded-16r p-12x group flex h-full cursor-pointer flex-col border transition-shadow duration-200 hover:shadow-md"
  >
    <div
      className={`rounded-12r relative ${TUTORIAL_CARD_THUMB_ASPECT_CLASS} w-full overflow-hidden`}
    >
      <MediaThumb
        src={tutorial.imageSrc}
        alt={tutorial.imageAlt}
        thumbnailSrc={tutorial.thumbnailUrl}
        mediaType="video"
        imgClassName="transition-transform duration-200 group-hover:scale-[1.07]"
        sizes="(max-width: 640px) 70vw, (max-width: 1024px) 40vw, (max-width: 1280px) 28vw, 18vw"
      />
      <div className="absolute inset-0 flex items-center justify-center bg-black/40">
        <div className="bg-surface-defaultWhite p-8x motion rounded-full duration-200 ease-in group-hover:scale-[1.25]">
          <IconPlay />
        </div>
      </div>
      {tutorial.duration ? (
        <span className="body-md text-font-inverse absolute bottom-3 left-3 drop-shadow">
          {tutorial.duration}
        </span>
      ) : null}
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

export default TutorialCard;
