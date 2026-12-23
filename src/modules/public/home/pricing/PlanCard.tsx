import { IconCheck } from "icons";
import Link from "next/link";
import Button from "st/components/Button";
import { AllTab } from "st/constants/tabular";
import { formatNumber } from "st/utils/parser";
import { CARD_SURFACE, CARD_SURFACE_OVERLAY } from "../cardSurface";
import type { PlanFeature } from "./plans";

type PlanCardProps = {
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  periodLabel: string;
  features: PlanFeature[];
  onPurchase?: () => void;
  isPending?: boolean;
};

function FeatureValue({ value }: { value: PlanFeature["value"] }) {
  if (value === true) {
    return (
      <span className="gap-4x text-font-brand flex items-center">
        <IconCheck width={16} height={16} aria-hidden className="shrink-0" />
        دارد
      </span>
    );
  }

  if (value === "-") {
    return <span className="text-font-brand">-</span>;
  }

  return <span className="text-font-brand">{value}</span>;
}

const PlanCard = ({
  title,
  description,
  price,
  originalPrice,
  discountPercent,
  periodLabel,
  features,
  onPurchase,
  isPending,
}: PlanCardProps) => {
  const hasDiscount =
    discountPercent != null && discountPercent > 0 && originalPrice != null;

  return (
    <article className={`${CARD_SURFACE} p-24x gap-24x flex w-full flex-col`}>
      <span aria-hidden className={CARD_SURFACE_OVERLAY} />
      <div className="gap-8x relative flex flex-col">
        <h3 className="heading-b5 text-font-default">{title}</h3>
        <p className="body-base text-font-neutral">{description}</p>
      </div>

      <div className="relative gap-4x flex flex-col">
        {hasDiscount ? (
          <>
            <div className="flex items-baseline justify-between gap-8x">
              <p className="gap-4x text-font-default body-base flex items-baseline line-through">
                <span>{formatNumber(originalPrice, "en")}</span>
                <span>تومان</span>
              </p>
              <span className="body-base text-font-default shrink-0">
                {periodLabel}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-8x">
              <p className="gap-4x text-font-accent flex items-baseline">
                <span className="heading-b3">{formatNumber(price, "en")}</span>
                <span className="body-base">تومان</span>
              </p>
              <span className="body-base text-font-accent shrink-0">
                {String(discountPercent)}% تخفیف
              </span>
            </div>
          </>
        ) : (
          <div className="flex items-baseline justify-between gap-8x">
            <p className="gap-4x text-font-default flex items-baseline">
              <span className="heading-b3">{formatNumber(price, "en")}</span>
              <span className="body-base">تومان</span>
            </p>
            <span className="body-xs text-font-neutral shrink-0">{periodLabel}</span>
          </div>
        )}
      </div>

      <ul className="gap-8x relative flex flex-col">
        {features.map((feature) => (
          <li
            key={feature.label}
            className="body-base gap-8x flex items-center justify-between"
          >
            <span className="text-font-default gap-8x flex min-w-0 items-start">
              <span
                aria-hidden
                className="bg-font-default mt-[0.6em] size-1.5 shrink-0 rounded-full"
              />
              <span className="gap-4x flex min-w-0 flex-wrap items-center">
                {feature.label}
                {feature.comingSoon ? (
                  <span className="text-font-accent shrink-0">(به‌زودی)</span>
                ) : null}
              </span>
            </span>
            <FeatureValue value={feature.value} />
          </li>
        ))}
      </ul>

      {onPurchase ? (
        <Button
          className="relative mt-auto w-full"
          onPress={onPurchase}
          isPending={isPending}
        >
          خرید اشتراک
        </Button>
      ) : (
        <Link href={AllTab.dashboard.link} className="relative mt-auto w-full">
          <Button  className="w-full">
            خرید اشتراک
          </Button>
        </Link>
      )}
    </article>
  );
};

export default PlanCard;
