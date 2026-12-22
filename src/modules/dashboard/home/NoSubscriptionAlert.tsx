"use client";

import { useState } from "react";
import { ToastCard } from "st/components/Toast";
import { GetApi } from "st/constants/api";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiQuery } from "st/hooks/useApi";
import { getRemainingPlanDays } from "@/modules/dashboard/subscription/SubscriptionBanner";
import type { CurrentSubscriptionResponse } from "@/modules/dashboard/subscription/subscription.types";
import BuySubscriptionModal from "@/modules/dashboard/wallet/BuySubscriptionModal";

const NoSubscriptionAlert = () => {
  const [dismissed, setDismissed] = useState(false);
  const buySubscriptionRef = useModalRef();

  const { data, isSuccess } = useApiQuery<CurrentSubscriptionResponse>({
    url: GetApi.currentSubscription.url,
    queryKey: GetApi.currentSubscription.key,
    hasToast: false,
  });

  const subscription = data?.data;
  const daysLeft = subscription?.endsAt
    ? getRemainingPlanDays(subscription.endsAt)
    : null;
  const isExpiringSoon = daysLeft !== null && daysLeft <= 3;
  const isFreePlan =
    !subscription ||
    subscription.source === "trial" ||
    subscription.planCode === "free";

  const showAlert = !dismissed && isSuccess && isFreePlan && !isExpiringSoon;

  return (
    <>
      {showAlert ? (
        <div className="mb-16x flex w-full shrink-0 justify-center">
          <ToastCard
            className="w-full"
            content={{
              title: "خرید اشتراک",
              description: "جهت استفاده از امکانات سایت، اشتراک تهیه کنید.",
              variant: "warning",
              mode: "withClose",
              action: {
                label: "خرید اشتراک",
                onPress: () => buySubscriptionRef.current.open(),
              },
            }}
            onClose={() => setDismissed(true)}
          />
        </div>
      ) : null}
      <BuySubscriptionModal ref={buySubscriptionRef} />
    </>
  );
};

export default NoSubscriptionAlert;
