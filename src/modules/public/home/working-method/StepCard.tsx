import { cn } from "tailwind-variants";
import { CARD_SURFACE, CARD_SURFACE_OVERLAY } from "../cardSurface";

type StepCardProps = {
  number: string;
  title: string;
  description: string;
  className?: string;
};

const StepCard = ({ number, title, description, className }: StepCardProps) => {
  return (
    <article
      className={cn(
        CARD_SURFACE,
        ` p-24x lg:max-xl:p-16x gap-8x flex min-h-[180px] flex-col`,
        className,
      )}
    >
      <span aria-hidden className={CARD_SURFACE_OVERLAY} />
      <span className="bg-secondary-500 rounded-6r body-xs mb-8x relative flex size-7 items-center justify-center text-white">
        {number}
      </span>
      <h3 className="heading-b6 text-font-default relative">{title}</h3>
      <p className="body-base lg:max-xl:body-xs text-font-secondary relative">
        {description}
      </p>
    </article>
  );
};

export default StepCard;
