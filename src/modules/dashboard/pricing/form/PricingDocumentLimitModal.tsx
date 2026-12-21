"use client";

import { IconInfoSquare } from "icons";
import Button from "st/components/Button";
import { Modal } from "st/components/Modal";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";

const TITLE = "محدودیت استفاده شما از این بخش به پایان رسید";

const PricingDocumentLimitModal = ({
  ref,
  onSubmitDocuments,
  onClosed,
}: {
  ref: ModalRefType;
  onSubmitDocuments: () => void;
  onClosed?: () => void;
}) => {
  const { isOpen, close, setIsOpen } = useModalController({
    ref,
    onClose: onClosed,
  });

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) close();
        else setIsOpen(true);
      }}
      modalName={TITLE}
      modalClassName="w-[580px] max-w-[90vw]"
      dialogClassName="items-center text-center"
    >
      <span className="bg-surface-defaultWhite border-border-brandSubtle text-font-brand rounded-10r p-8x flex items-center justify-center border">
        <IconInfoSquare width={32} height={32} />
      </span>
      <div className="gap-16x flex w-full flex-col">
        <h5 className="heading-b5 text-font-default">{TITLE}</h5>
        <p className="body-base text-font-neutral">
          برای استفاده بیشتر از قابلیت محاسبه قیمت تابلو مدارک شغلی خود را
          بارگذاری کنید.
        </p>
      </div>
      <div className="gap-16x flex w-full flex-col-reverse sm:flex-row">
        <Button
          type="button"
          color="ghost"
          onPress={close}
          className="sm:flex-1"
        >
          بستن
        </Button>
        <Button
          type="button"
          color="primary"
          onPress={onSubmitDocuments}
          className="sm:flex-1"
        >
          ارسال مدارک
        </Button>
      </div>
    </Modal>
  );
};

export default PricingDocumentLimitModal;
