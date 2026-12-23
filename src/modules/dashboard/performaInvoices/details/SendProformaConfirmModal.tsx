"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import PhoneLink from "@/components/PhoneLink";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

export type SendProformaConfirmPayload = {
  id: string;
  customerName: string;
  customerPhone: string;
};

const SendProformaConfirmModal = ({ ref }: { ref: ModalRefType }) => {
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const { isOpen, close, payload } =
    useModalController<SendProformaConfirmPayload>({ ref });

  const { mutate: sendProforma, isPending } = useApiMutation({
    url: payload?.id ? SendApi.sendProforma(payload.id) : "",
    invalidateQueries: payload?.id
      ? [GetApi.proformas.key, GetApi.proforma.key(payload.id)]
      : [GetApi.proformas.key],
    successMessage: "پیش‌فاکتور برای مشتری ارسال شد",
    onSuccess: close,
  });

  const handleOpenChange = (open: boolean) => {
    if (!open && !isPending) close();
  };

  const handleConfirm = () => {
    if (!payload?.id || isPending) return;
    sendProforma(undefined);
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalName="send-proforma-confirm"
      desktopModalClassName="w-full max-w-[600px]"
    >
      <form
        className="gap-24x flex flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          handleConfirm();
        }}
      >
        <ModalHeader
          title="ارسال پیش‌فاکتور برای مشتری"
          description="پیش‌فاکتور برای مشتری ارسال می‌شود."
          onOpenChange={handleOpenChange}
        />

        <div className="gap-12x flex flex-col">
          <p className="body-base text-font-default">
            با تأیید، لینک مشاهده پیش‌فاکتور با پیامک برای مشتری فرستاده
            می‌شود. مشتری می‌تواند از همان لینک پیش‌فاکتور را ببیند و در صورت
            تأیید، آن را تأیید کند.
          </p>
          {payload?.customerName ? (
            <p className="body-base text-font-default">
              مشتری: {payload.customerName}
            </p>
          ) : null}
          {payload?.customerPhone ? (
            <p className="body-base text-font-neutral">
              شماره پیامک: <PhoneLink phone={payload.customerPhone} />
            </p>
          ) : null}
        </div>

        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="تایید و ارسال"
          isPending={isPending}
          planLocked={!canWriteCrm}
          planFeature="crm"
        />
      </form>
    </ResponsiveModal>
  );
};

export default SendProformaConfirmModal;
