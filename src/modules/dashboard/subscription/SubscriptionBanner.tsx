"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ToastCard } from "st/components/Toast";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useApiQuery } from "st/hooks/useApi";
import type {
  CurrentSubscription,
  CurrentSubscriptionResponse,
} from "./subscription.types";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Remaining whole days until `endsAt` (ISO). Past end → 0. */
export const getRemainingPlanDays = (endsAt: string, now = Date.now()) => {
  const endMs = new Date(endsAt).getTime();
  if (!Number.isFinite(endMs)) return null;
  return Math.max(0, Math.ceil((endMs - now) / MS_PER_DAY));
};

export const formatSubscriptionPlanTitle = (
  subscription?: Pick<CurrentSubscription, "planTitle" | "planCode" | "source"> | null,
): string | null => {
  if (!subscription) return null;
  const baseTitle = subscription.planTitle?.trim() || subscription.planCode?.trim();
  if (!baseTitle) return null;
  if (subscription.source === "trial" && !baseTitle.includes("آزمایشی")) {
    return `${baseTitle} آزمایشی`;
  }
  return baseTitle;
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

  if (daysLeft === null || daysLeft > 3 || !subscription) return null;

  const planTitle = formatSubscriptionPlanTitle(subscription) ?? subscription.planCode;

  return (
    <div className="px-16x py-12x flex w-full shrink-0 justify-center  ">
      <ToastCard
        className="w-full "
        content={{
          title: "تمدید اشتراک",
          description: `از پلن «${planTitle}» ${String(daysLeft)} روز باقی مانده است. جهت استفاده از امکانات سایت، اشتراک تهیه کنید.`,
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
