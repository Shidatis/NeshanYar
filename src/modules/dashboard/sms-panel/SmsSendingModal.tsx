"use client";

import { ResultMessage } from "@/components/ResultMessage";
import { StepTransition } from "@/modules/auth/StepTransition";
import { IconCheck } from "icons";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";

type Props = {
  ref: ModalRefType;
  /** The create request is in flight */
  isSending: boolean;
};

/**
 * Send-now campaign: «در حال ارسال» while the request runs, then success.
 * The server send can't be aborted, so closing only hides the modal.
 */
const SmsSendingModal = ({ ref, isSending }: Props) => {
  const { isOpen, close } = useModalController({ ref });

  const setIsOpen = (open: boolean) => {
    if (!open) close();
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      desktopModalClassName="w-[480px] max-w-[92vw]"
      modalName="sms-sending"
    >
      <StepTransition stepKey={isSending ? "sending" : "sent"}>
        {isSending ? (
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
                کمپین شما تأیید شده و فرآیند ارسال پیامک به مخاطبان انتخاب‌شده
                در حال انجام است.
              </p>
            </div>
            <div className="border-border-subtle pt-12x border-t border-dashed">
              <Button color="ghost" className="w-full" onPress={close}>
                بستن
              </Button>
            </div>
          </div>
        ) : (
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
        )}
      </StepTransition>
    </ResponsiveModal>
  );
};

export default SmsSendingModal;
