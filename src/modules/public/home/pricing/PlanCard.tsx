import Button from "st/components/Button";
import { CARD_SURFACE, CARD_SURFACE_OVERLAY } from "../cardSurface";

type PlanCardProps = {
  title: string;
  description: string;
  /** In toman */
  price: number;
  periodLabel: string;
  features: string[];
  onPurchase?: () => void;
};

const PlanCard = ({
  title,
  description,
  price,
  periodLabel,
  features,
  onPurchase,
}: PlanCardProps) => {
  return (
    <article
      className={`${CARD_SURFACE} p-24x gap-24x flex w-full max-w-[390px] flex-col  sm:max-w-full`}
    >
      <span aria-hidden className={CARD_SURFACE_OVERLAY} />
      <div className="gap-8x relative flex flex-col">
        <h3 className="heading-b5 text-font-default">{title}</h3>
        <p className="body-base ">{description}</p>
      </div>

      <div className="gap-4x relative flex flex-col">
        <span className="body-xs ">{periodLabel}</span>
        <p className="gap-4x text-font-default flex items-baseline">
          <span className="heading-b3">{price.toLocaleString("fa-IR")}</span>
          <span className="body-base">تومان</span>
        </p>
      </div>

      <ul className="gap-8x relative flex flex-col">
        {features.map((feature) => (
          <li
            key={feature}
            className="body-base text-font-default gap-8x flex items-start"
          >
            <span
              aria-hidden
              className="bg-primary-500 mt-[0.6em] size-1.5 shrink-0 rounded-full"
            />
            {feature}
          </li>
        ))}
      </ul>

      <Button
        shape="rounded"
        className="relative mt-auto w-full"
        onPress={onPurchase}
      >
        خرید اشتراک
      </Button>
    </article>
  );
};

export default PlanCard;
