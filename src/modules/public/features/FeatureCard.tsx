import type { ReactNode } from "react";
import { CARD_SURFACE, CARD_SURFACE_OVERLAY } from "../home/cardSurface";

type FeatureCardProps = {
  icon: ReactNode;
  title: string;
  description: string;
  className?: string;
};

const FeatureCard = ({
  icon,
  title,
  description,
  className = "",
}: FeatureCardProps) => {
  return (
    <article
      className={`${CARD_SURFACE} p-24x lg:max-xl:p-16x gap-8x flex min-h-[250px] flex-col justify-center ${className}`}
    >
      <span aria-hidden className={CARD_SURFACE_OVERLAY} />
      <span aria-hidden className="text-font-secondary mb-8x relative flex">
        {icon}
      </span>
      <h3 className="heading-b5 lg:max-xl:heading-b6 text-font-default relative">
        {title}
      </h3>
      <p className="body-base lg:max-xl:body-xs relative">{description}</p>
    </article>
  );
};

export default FeatureCard;
