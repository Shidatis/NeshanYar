"use client";

import { ResultMessage } from "@/components/ResultMessage";
import { StepTransition } from "@/modules/auth/StepTransition";
import { IconCheck, IconDangerTriangle } from "icons";
import { useState } from "react";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import type { SmsCampaign } from "./smsCampaign.types";

export type SmsSendingPayload = { campaignId: string };

type Props = {
  ref: ModalRefType;
  campaigns: SmsCampaign[];
  onCancel: (campaignId: string) => void;
};

/** مدال ارسال کمپین؛ صفحه از وضعیت کمپین می‌آید: در حال ارسال ← موفق / لغو شده */
const SmsSendingModal = ({ ref, campaigns, onCancel }: Props) => {
  const [campaignId, setCampaignId] = useState<string>();
  const { isOpen, close } = useModalController<SmsSendingPayload>({
    ref,
    onOpen: (data) => setCampaignId(data?.campaignId),
  });

  const setIsOpen = (open: boolean) => {
    if (!open) close();
  };

  const status = campaigns.find((campaign) => campaign.id === campaignId)?.status;

  const renderScreen = () => {
    switch (status) {
      case "sending":
        return (
          <div className="gap-24x flex flex-col">
            <div className="gap-12x flex flex-col items-center text-center">
              <div
                role="status"
                aria-label="در حال ارسال"
                className="border-primary-500 size-10 animate-spin rounded-full border-4 border-t-transparent"
              />
              <h6 className="heading-b6 text-font-default">
                در حال ارسال پیامک‌ها هستیم
              </h6>
              <p className="body-base text-font-default">
                کمپین شما تأیید شده و فرآیند ارسال پیامک به مخاطبان انتخاب‌شده در
                حال انجام است. تا پایان ارسال می‌توانید این عملیات را لغو کنید.
              </p>
            </div>
            <div className="border-border-subtle pt-12x gap-12x flex flex-col border-t border-dashed sm:flex-row">
              <Button color="ghost" className="w-full" onPress={close}>
                بستن
              </Button>
              <Button
                color="error"
                variant="outlined"
                className="w-full"
                onPress={() => campaignId && onCancel(campaignId)}
              >
                لغو عملیات
              </Button>
            </div>
          </div>
        );
      case "completed":
        return (
          <ResultMessage
            icon={<IconCheck width={24} height={24} />}
            title="کمپین با موفقیت اجرا شد"
            onClose={close}
          >
            <p className="body-base text-font-default">
              پیامک کمپین برای مخاطبان انتخاب‌شده ارسال شد. برای مشاهده جزئیات
              کمپین و وضعیت آن، به لیست کمپین‌ها مراجعه کنید.
            </p>
          </ResultMessage>
        );
      case "canceled":
        return (
          <ResultMessage
            tone="error"
            icon={<IconDangerTriangle width={24} height={24} />}
            title="کمپین لغو شد"
            onClose={close}
          >
            <p className="body-base text-font-default">
              اجرای این کمپین لغو شده و پیامکی برای مخاطبان ارسال نشده است. برای
              اجرای مجدد، می‌توانید کمپین را بررسی و دوباره تنظیم کنید.
            </p>
          </ResultMessage>
        );
      default:
        return null;
    }
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      desktopModalClassName="w-[480px] max-w-[92vw]"
      modalName="sms-sending"
    >
      <StepTransition stepKey={status ?? "none"}>{renderScreen()}</StepTransition>
    </ResponsiveModal>
  );
};

export default SmsSendingModal;
