"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ToastCard } from "st/components/Toast";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useApiQuery } from "st/hooks/useApi";
import type { CurrentSubscriptionResponse } from "@/modules/dashboard/subscription/subscription.types";

const NoSubscriptionAlert = () => {
  const router = useRouter();
  const [dismissed, setDismissed] = useState(false);

  const { data, isSuccess } = useApiQuery<CurrentSubscriptionResponse>({
    url: GetApi.currentSubscription.url,
    queryKey: GetApi.currentSubscription.key,
    hasToast: false,
  });

  const subscription = data?.data;
  const isFreePlan =
    !subscription ||
    subscription.source === "trial" ||
    subscription.planCode === "free";

  if (dismissed || !isSuccess || !isFreePlan) return null;

  return (
    <div className="mb-16x flex w-full shrink-0 justify-center">
      <ToastCard
        className="w-full"
        content={{
          title: "خرید اشتراک",
          description:
            "جهت استفاده از امکانات سایت، اشتراک تهیه کنید.",
          variant: "warning",
          mode: "withClose",
          // action: {
          //   label: "خرید اشتراک",
          //   onPress: () => {
          //     router.push(AllTab.buySubscription.link);
          //   },
          // },
        }}
        onClose={() => setDismissed(true)}
      />
    </div>
  );
};

export default NoSubscriptionAlert;
