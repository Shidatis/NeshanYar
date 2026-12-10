"use client";

import Link from "next/link";
import { useState } from "react";
import { IconClose } from "icons";
import Button from "st/components/Button";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useApiQuery } from "st/hooks/useApi";
import type { CurrentSubscriptionResponse } from "./subscription.types";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Remaining whole days until `endsAt` (ISO). Past end → 0. */
export const getRemainingPlanDays = (endsAt: string, now = Date.now()) => {
  const endMs = new Date(endsAt).getTime();
  if (!Number.isFinite(endMs)) return null;
  return Math.max(0, Math.ceil((endMs - now) / MS_PER_DAY));
};

const SubscriptionBanner = () => {
  const [dismissed, setDismissed] = useState(false);

  const { data } = useApiQuery<CurrentSubscriptionResponse>({
    url: GetApi.subscriptionCurrent.url,
    queryKey: GetApi.subscriptionCurrent.key,
    hasToast: false,
  });

  const subscription = data?.data;
  const endsAt = subscription?.endsAt;
  const daysLeft = endsAt && !dismissed ? getRemainingPlanDays(endsAt) : null;

  if (daysLeft === null || !subscription) return null;

  const planTitle = subscription.planTitle?.trim() || subscription.planCode;
  const isTrial = subscription.source === "trial";
  const planLabel = isTrial ? `رایگان «${planTitle}»` : `«${planTitle}»`;

  return (
    <div className="px-16x pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+0.75rem)] z-50 flex justify-center">
      <div
        role="status"
        className="border-border-warning bg-surface-warningSubtle px-16x py-12x gap-12x rounded-12r pointer-events-auto flex w-fit max-w-full flex-wrap items-center justify-center border shadow-md"
      >
        <p className="body-base text-font-warning min-w-0 text-center">
          از پلن {planLabel} {String(daysLeft)} روز باقی مانده است.
        </p>

        <div className="gap-8x flex shrink-0 items-center">
          <Link href={AllTab.buySubscription.link}>
            <Button size="sm" color="warning" variant="default">
              تمدید اشتراک
            </Button>
          </Link>
          <Button
            color="ghost"
            size="sm"
            shape="default"
            aria-label="بستن"
            iconLeft={<IconClose width={16} height={16} />}
            onPress={() => setDismissed(true)}
          />
        </div>
      </div>
    </div>
  );
};

export default SubscriptionBanner;
