"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ToastCard } from "st/components/Toast";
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
  const router = useRouter();
  const [dismissed, setDismissed] = useState(false);

  const { data } = useApiQuery<CurrentSubscriptionResponse>({
    url: GetApi.subscriptionCurrent.url,
    queryKey: GetApi.subscriptionCurrent.key,
    hasToast: false,
  });

  const subscription = data?.data;
  const endsAt = subscription?.endsAt;
  const daysLeft = endsAt && !dismissed ? getRemainingPlanDays(endsAt) : null;

  if (daysLeft === null || daysLeft >= 365 || !subscription) return null;

  const planTitle = subscription.planTitle?.trim() || subscription.planCode;
  const isTrial = subscription.source === "trial";
  const planLabel = isTrial ? `رایگان «${planTitle}»` : `«${planTitle}»`;

  return (
    <div className="px-16x py-12x flex w-full shrink-0 justify-center  ">
      <ToastCard
        className="w-full "
        content={{
          title: "تمدید اشتراک",
          description: `از پلن ${planLabel} ${String(daysLeft)} روز باقی مانده است.`,
          variant: "warning",
          mode: "withClose",
          action: {
            label: "تمدید اشتراک",
            onPress: () => {
              router.push(AllTab.buySubscription.link);
            },
          },
        }}
        onClose={() => setDismissed(true)}
      />
    </div>
  );
};

export default SubscriptionBanner;
