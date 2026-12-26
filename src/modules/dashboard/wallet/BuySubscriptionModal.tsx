"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import {
  formatSubscriptionPlanTitle,
  getRemainingPlanDays,
} from "@/modules/dashboard/subscription/SubscriptionBanner";
import type { DisplayPlan } from "@/modules/public/home/pricing/mapSubscriptionPlans";
import PlanOfferGrid from "@/modules/public/home/pricing/PlanOfferGrid";
import { getPlanPeriodPricing } from "@/modules/public/home/pricing/plans";
import { useSubscriptionPlans } from "@/modules/public/home/pricing/useSubscriptionPlans";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import {
  useModalController,
  useModalRef,
  type ModalRefType,
} from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { useToast } from "st/hooks/useToast";
import SubscriptionActivationModal, {
  type SubscriptionActivationPayload,
} from "./SubscriptionActivationModal";
import { savePaymentReceiptDraft } from "./paymentReceiptStorage";
import { useUserStore } from "st/store/user";
import type {
  BuySubscriptionPayload,
  CheckoutResponse,
  CurrentSubscriptionResponse,
  StartCheckoutBody,
  SubscriptionActivation,
} from "./wallet.types";
import { WALLET_PLACEHOLDER } from "./walletDisplay";

const BuySubscriptionModal = ({ ref }: { ref: ModalRefType }) => {
  const { isOpen, setIsOpen, payload } =
    useModalController<BuySubscriptionPayload>({ ref });
  const { showToast } = useToast();
  const activationRef = useModalRef();
  const activeWorkspaceId = useUserStore(
    (s) => s.user?.activeWorkspace?.id ?? "",
  );
  const targetWorkspaceId = payload?.workspaceId;
  const buyingForOtherWorkspace =
    Boolean(targetWorkspaceId) &&
    String(targetWorkspaceId) !== String(activeWorkspaceId);

  const { data: subscriptionData } = useApiQuery<CurrentSubscriptionResponse>({
    url: GetApi.currentSubscription.url,
    queryKey: GetApi.currentSubscription.key,
    queryOptions: { enabled: isOpen && !buyingForOtherWorkspace },
  });
  const { durations } = useSubscriptionPlans(isOpen);

  const subscription = subscriptionData?.data;
  const hasPaidSubscription =
    !!subscription &&
    subscription.source !== "trial" &&
    subscription.planCode !== "free";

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
      activationRef.current?.close();
      setIsOpen(false);
      if (res.data.paid || !res.data.paymentUrl) {
        showToast({
          type: "success",
          content: "اشتراک شما با موفقیت فعال شد.",
          hasClose: true,
          hasCopy: false,
          duration: 2000,
        });
        return;
      }

      if (res.data.authority) {
        savePaymentReceiptDraft({
          kind: "subscription",
          amountToman:
            res.data.gatewayAmountToman > 0
              ? res.data.gatewayAmountToman
              : res.data.amountToman,
          authority: res.data.authority,
        });
      }
      window.location.assign(res.data.paymentUrl);
    },
  });

  const startCheckout = (
    planCode: string,
    months: number,
    activation?: SubscriptionActivation,
  ) => {
    checkout({
      planCode,
      months,
      ...(activation ? { activation } : {}),
      ...(targetWorkspaceId ? { workspaceId: targetWorkspaceId } : {}),
    });
  };

  const handlePurchase = (plan: DisplayPlan, billingMonths: number) => {
    if (
      buyingForOtherWorkspace ||
      !hasPaidSubscription ||
      !subscription
    ) {
      startCheckout(plan.code, billingMonths);
      return;
    }

    const duration = durations.find((item) => item.months === billingMonths);
    const endsAt = subscription.endsAt;
    activationRef.current.open({
      planCode: plan.code,
      planTitle: plan.title,
      billingMonths,
      listPriceToman: getPlanPeriodPricing(
        plan.price,
        duration ?? { months: billingMonths, discountPercent: 0 },
      ).price,
      durationDays: duration?.days ?? billingMonths * 30,
      currentPlanCode: subscription.planCode,
      currentPlanTitle:
        formatSubscriptionPlanTitle(subscription) || WALLET_PLACEHOLDER,
      currentDaysLeft: endsAt ? (getRemainingPlanDays(endsAt) ?? 0) : 0,
      ...(targetWorkspaceId ? { workspaceId: targetWorkspaceId } : {}),
    } satisfies SubscriptionActivationPayload);
  };

  return (
    <>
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

        <PlanOfferGrid
          key={isOpen ? "open" : "closed"}
          enabled={isOpen}
          cardsClassName="gap-16x grid grid-cols-1 md:grid-cols-3"
          isPurchasePending={isPending}
          pendingPlanCode={variables?.body.planCode}
          onPurchase={handlePurchase}
        />
      </ResponsiveModal>

      <SubscriptionActivationModal
        ref={activationRef}
        isPending={isPending}
        onContinue={(activationPayload, activation) =>
          startCheckout(
            activationPayload.planCode,
            activationPayload.billingMonths,
            activation,
          )
        }
      />
    </>
  );
};

export default BuySubscriptionModal;
