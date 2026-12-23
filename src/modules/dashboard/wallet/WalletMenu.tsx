"use client";

import SmsCreditModal from "@/modules/dashboard/sms-panel/SmsCreditModal";
import type { SmsSummaryResponse } from "@/modules/dashboard/sms-panel/smsCampaign.types";
import {
  formatSubscriptionPlanTitle,
  getRemainingPlanDays,
} from "@/modules/dashboard/subscription/SubscriptionBanner";
import {
  IconAdd,
  IconAltArrowDown,
  IconAltArrowLeft,
  IconArrowToTopRight,
  IconClose,
  IconWalletMoney,
} from "icons";
import Link from "next/link";
import { useState } from "react";
import {
  Button as AriaButton,
  Dialog,
  DialogTrigger,
  Popover,
} from "react-aria-components";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiQuery } from "st/hooks/useApi";
import { useUserStore } from "st/store/user";
import { formatNumber } from "st/utils/parser";
import { cn } from "st/utils/utils";
import BuySubscriptionModal from "./BuySubscriptionModal";
import { canAccessWallet } from "./canAccessWallet";
import ChargeWalletModal from "./ChargeWalletModal";
import type {
  CurrentSubscriptionResponse,
  WalletResponse,
} from "./wallet.types";
import { getWalletBalanceToman } from "./wallet.types";
import { formatTomanAmount, WALLET_PLACEHOLDER } from "./walletDisplay";

type WalletMenuProps = {
  className?: string;
  triggerClassName?: string;
};

const WalletMenu = ({ className, triggerClassName }: WalletMenuProps) => {
  const workspace = useUserStore((s) => s.user?.activeWorkspace);
  const canSeeWallet = canAccessWallet(workspace);

  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const chargeRef = useModalRef();
  const smsCreditRef = useModalRef();
  const buySubscriptionRef = useModalRef();

  const { data: subscriptionData } = useApiQuery<CurrentSubscriptionResponse>({
    url: GetApi.currentSubscription.url,
    queryKey: GetApi.currentSubscription.key,
    queryOptions: { enabled: canSeeWallet },
  });

  const { data: walletData } = useApiQuery<WalletResponse>({
    url: GetApi.wallet.url,
    queryKey: GetApi.wallet.key,
    queryOptions: { enabled: canSeeWallet },
  });
  const { data: smsSummaryData } = useApiQuery<SmsSummaryResponse>({
    url: GetApi.smsSummary.url,
    queryKey: GetApi.smsSummary.key,
    queryOptions: { enabled: canSeeWallet },
  });
  const smsSummary = smsSummaryData?.data;

  const planTitle = formatSubscriptionPlanTitle(subscriptionData?.data);
  const endsAt = subscriptionData?.data?.endsAt;
  const daysLeft = endsAt ? getRemainingPlanDays(endsAt) : null;
  const remainingLabel =
    daysLeft == null ? WALLET_PLACEHOLDER : `${String(daysLeft)} روز`;
  const balanceLabel = formatTomanAmount(getWalletBalanceToman(walletData));
  const smsCreditLabel =
    smsSummary?.smsCreditParts == null
      ? WALLET_PLACEHOLDER
      : formatNumber(smsSummary.smsCreditParts, "en");

  const openChargeModal = () => {
    setIsPanelOpen(false);
    chargeRef.current.open();
  };

  const openBuySubscriptionModal = () => {
    setIsPanelOpen(false);
    buySubscriptionRef.current.open();
  };

  const openSmsCreditModal = () => {
    setIsPanelOpen(false);
    smsCreditRef.current.open();
  };

  if (!canSeeWallet) return null;

  return (
    <>
      <DialogTrigger isOpen={isPanelOpen} onOpenChange={setIsPanelOpen}>
        <AriaButton
          aria-label="کیف‌پول"
          className={cn(
            "gap-8x px-12x border-border-brand bg-surface-defaultWhite",
            "body-base text-font-brand flex h-10.5 items-center rounded-8r border",
            "cursor-pointer outline-none transition-colors",
            "hover:bg-surface-brandSubtle pressed:bg-surface-brandMuted",
            "focus-visible:ring-border-brand focus-visible:ring-2",
            triggerClassName,
            className,
          )}
        >
          <IconWalletMoney width={20} height={20} className="shrink-0" />
          <span className="flex-1 truncate text-start">کیف‌پول</span>
          <IconAltArrowDown width={20} height={20} className="text-font-neutral shrink-0" />
        </AriaButton>

        <Popover
          placement="bottom end"
          offset={8}
          dir="rtl"
          className="entering:animate-in entering:fade-in entering:zoom-in-95 entering:duration-200 exiting:animate-out exiting:fade-out exiting:zoom-out-95 exiting:duration-150 z-50 overflow-visible bg-transparent p-0 shadow-none outline-none"
        >
          <Dialog
            aria-label="کیف‌پول تابلویار"
            dir="rtl"
            className="rtl border-border-subtle bg-surface-defaultWhite rounded-12r p-16x gap-16x flex w-[min(22.5rem,calc(100vw-2rem))] flex-col border shadow-md outline-none"
          >
            <div className="gap-8x flex items-start justify-between">
              <h2 className="heading-b6">کیف‌پول تابلویار</h2>
              <Button
                iconLeft={<IconClose />}
                color="ghost"
                shape="rounded"
                aria-label="بستن"
                className="shrink-0"
                onPress={() => setIsPanelOpen(false)}
              />
            </div>

            <div className="gap-12x pb-16x border-border-subtle flex flex-col border-b border-dashed">
              <div className="gap-8x flex items-center justify-between">
                <span className="body-base text-font-neutral">نوع اشتراک</span>
                <span className="body-base text-font-brand">
                  {planTitle || WALLET_PLACEHOLDER}
                </span>
              </div>
              <div className="gap-8x flex items-center justify-between">
                <span className="body-base text-font-neutral">
                  زمان باقی‌مانده تا پایان
                </span>
                <span className="gap-4x body-base flex items-center text-font-accent">
                  {remainingLabel}
                </span>
              </div>
              <Button
                variant="outlined"
                color="primary"
                iconLeft={<IconArrowToTopRight width={20} height={20} />}
                className="w-full"
                onPress={openBuySubscriptionModal}
              >
                خرید / ارتقا اشتراک
              </Button>
            </div>

            <div className="border-border-brand bg-surface-brandSubtle rounded-12r p-16x gap-12x flex flex-col border">
              <span className="body-base text-font-neutral">موجودی قابل استفاده</span>
              <p className="heading-b4 text-font-brand">{balanceLabel}</p>
              <Button
                iconLeft={<IconAdd width={20} height={20} />}
                className="w-full"
                onPress={openChargeModal}
              >
                افزایش موجودی
              </Button>
            </div>

            <div className="gap-12x flex flex-col">
              <div className="gap-8x flex items-center justify-between">
                <h3 className="body-base font-bold">اعتبار پنل پیامکی</h3>
                <Badge color="success" variant="filled" size="sm">
                  فعال
                </Badge>
              </div>

              <div className="gap-8x flex flex-col">
                <div className="gap-8x flex items-center justify-between">
                  <span className="body-base text-font-neutral">
                    تعداد پیامک باقی‌مانده
                  </span>
                  <span className="body-base">{smsCreditLabel}</span>
                </div>
              </div>

              <Button
                variant="outlined"
                color="primary"
                className="w-full"
                onPress={openSmsCreditModal}
              >
                خرید اعتبار پنل پیامکی
              </Button>
            </div>

            <div className="pt-8x border-border-subtle border-t border-dashed">
              <Link
                href={AllTab.financialTransactions.link}
                className="gap-4x text-font-brand body-base inline-flex items-center"
                onClick={() => setIsPanelOpen(false)}
              >
                مشاهده تراکنش‌های مالی
                <IconAltArrowLeft width={20} height={20} className="shrink-0" />
              </Link>
            </div>
          </Dialog>
        </Popover>
      </DialogTrigger>

      <ChargeWalletModal ref={chargeRef} />
      <SmsCreditModal ref={smsCreditRef} />
      <BuySubscriptionModal ref={buySubscriptionRef} />
    </>
  );
};

export default WalletMenu;
