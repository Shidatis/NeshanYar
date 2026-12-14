"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import PlanCard from "@/modules/public/home/pricing/PlanCard";
import { PLANS } from "@/modules/public/home/pricing/plans";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { useToast } from "st/hooks/useToast";
import type { CheckoutResponse, StartCheckoutBody } from "./wallet.types";

const BuySubscriptionModal = ({ ref }: { ref: ModalRefType }) => {
  const { isOpen, setIsOpen } = useModalController({ ref });
  const { showToast } = useToast();

  const {
    mutate: checkout,
    isPending,
    variables,
  } = useApiMutation<CheckoutResponse, StartCheckoutBody>({
    url: SendApi.subscriptionCheckout,
    hasSuccessToast: false,
    invalidateQueries: [
      GetApi.currentSubscription.key,
      GetApi.wallet.key,
    ],
    onSuccess: (res) => {
      if (res.data.paid || !res.data.paymentUrl) {
        setIsOpen(false);
        showToast({
          type: "success",
          content: "اشتراک شما با موفقیت فعال شد.",
          hasClose: true,
          hasCopy: false,
          duration: 2000,
        });
        return;
      }

      window.location.assign(res.data.paymentUrl);
    },
  });

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      desktopModalClassName="w-full max-w-[1100px]"
      modalName="buy-subscription"
    >
      <ModalHeader
        title="خرید اشتراک"
        description="مدل اشتراک مورد نظر خود را انتخاب کنید."
        onOpenChange={setIsOpen}
      />

      <div className="gap-16x grid grid-cols-1 md:grid-cols-3">
        {PLANS.map((plan) => (
          <PlanCard
            key={plan.code}
            title={plan.title}
            description={plan.description}
            price={plan.price}
            periodLabel="ماهانه"
            features={plan.features}
            isPending={isPending && variables?.body.planCode === plan.code}
            onPurchase={() => checkout({ planCode: plan.code })}
          />
        ))}
      </div>
    </ResponsiveModal>
  );
};

export default BuySubscriptionModal;
