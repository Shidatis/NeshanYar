import Image from "next/image";
import React from "react";
import { CARD_SURFACE, CARD_SURFACE_OVERLAY } from "../cardSurface";

interface props {
  imageurl: string;
  title: string;
  description: string;
}

const TemplateCard = ({ imageurl, title, description }: props) => {
  return (
    <div
      className={`${CARD_SURFACE} gap-32x p-16x flex flex-col md:min-w-0 md:flex-1`}
    >
      <span aria-hidden className={CARD_SURFACE_OVERLAY} />
      <div className="rounded-6r group-hover:border-border-subtle medium relative aspect-[300/200] w-full overflow-hidden border border-transparent">
        <Image
          src={imageurl}
          alt={title}
          fill
          sizes="(min-width: 1280px) calc((100vw - 224px) / 3 - 32px), (min-width: 1024px) calc((100vw - 96px) / 3 - 32px), (min-width: 768px) calc((100vw - 80px) / 3 - 32px), calc(100vw - 64px)"
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
        />
      </div>
      <div className="gap-8x relative flex flex-col">
        <h3 className="heading-b6">{title}</h3>
        <p className="body-base">{description}</p>
      </div>
    </div>
  );
};

export default TemplateCard;
