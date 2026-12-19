"use client";

import { ResultMessage } from "@/components/ResultMessage";
import { StepTransition } from "@/modules/auth/StepTransition";
import { IconCheck, IconClockCircle } from "icons";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";

type Props = {
  ref: ModalRefType;
  /** The create request is in flight */
  isSending: boolean;
  /** Custom free-text send waits for admin approval */
  awaitsAdminReview?: boolean;
  /** Custom send was scheduled for a later time */
  isScheduled?: boolean;
};

/**
 * Send-now campaign: «در حال ارسال» while the request runs, then success.
 * Custom text waits for admin review instead of going out immediately.
 * The server send can't be aborted, so closing only hides the modal.
 */
const SmsSendingModal = ({
  ref,
  isSending,
  awaitsAdminReview = false,
  isScheduled = false,
}: Props) => {
  const { isOpen, close } = useModalController({ ref });

  const setIsOpen = (open: boolean) => {
    if (!open) close();
  };

  const sendingTitle = awaitsAdminReview
    ? "در حال ثبت درخواست هستیم"
    : "در حال ارسال پیامک‌ها هستیم";
  const sendingBody = awaitsAdminReview
    ? "درخواست شما در حال ثبت است و پس از تأیید مدیر برای مخاطبان انتخاب‌شده ارسال می‌شود."
    : "کمپین شما تأیید شده و فرآیند ارسال پیامک به مخاطبان انتخاب‌شده در حال انجام است.";

  const successTitle = awaitsAdminReview
    ? "درخواست ارسال ثبت شد"
    : "کمپین با موفقیت اجرا شد";
  const successBody = awaitsAdminReview
    ? isScheduled
      ? "پیامک شما پس از تأیید مدیر، در زمان تعیین‌شده برای مخاطبان انتخاب‌شده ارسال می‌شود. وضعیت درخواست را می‌توانید در فهرست کمپین‌ها ببینید."
      : "پیامک شما پس از تأیید مدیر برای مخاطبان انتخاب‌شده ارسال می‌شود. وضعیت درخواست را می‌توانید در فهرست کمپین‌ها ببینید."
    : "پیامک کمپین برای مخاطبان انتخاب‌شده ارسال شد. برای مشاهده جزئیات کمپین و وضعیت آن، به لیست کمپین‌ها مراجعه کنید.";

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
                aria-label={sendingTitle}
                className="border-primary-500 size-10 animate-spin rounded-full border-4 border-t-transparent"
              />
              <h6 className="heading-b6 text-font-default">{sendingTitle}</h6>
              <p className="body-base text-font-default">{sendingBody}</p>
            </div>
            <div className="border-border-subtle pt-12x border-t border-dashed">
              <Button color="ghost" className="w-full" onPress={close}>
                بستن
              </Button>
            </div>
          </div>
        ) : (
          <ResultMessage
            icon={
              awaitsAdminReview ? (
                <IconClockCircle width={24} height={24} />
              ) : (
                <IconCheck width={24} height={24} />
              )
            }
            title={successTitle}
            onClose={close}
          >
            <p className="body-base text-font-default">{successBody}</p>
          </ResultMessage>
        )}
      </StepTransition>
    </ResponsiveModal>
  );
};

export default SmsSendingModal;
