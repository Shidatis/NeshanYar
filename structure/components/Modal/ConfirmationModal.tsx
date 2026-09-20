import React, { forwardRef } from "react";
import Modal from "./Modal";
import { useModalController } from "st/hooks/ModalRef";
import Button from "../Button";

export type ConfirmationModalRef = {
  open: () => void;
  close: () => void;
};

interface IConfirmationModalProps {
  title?: string;
  description: string;
  handleSubmit?: VoidFunction;
  confirmButtonText: string;
}

const ConfirmationModal = forwardRef<
  ConfirmationModalRef,
  IConfirmationModalProps
>(({ title, description, handleSubmit, confirmButtonText }, ref) => {
  const { setIsOpen, isOpen, close } = useModalController({ ref });

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalClassName="w-[580px]  rounded-2xl-n md:rounded-4xl bg-surface-default"
      dialogClassName="p-24x flex flex-col  w-full items-start justify-center gap-24x"
    >
      <span className="bg-error-transparent border-border-errorSubtle text-font-error bg-surface-errorSubtle rounded-8r p-8x flex items-center justify-center border">
        {/* <IconShieldWarning width={28} height={28} viewBox="0 0 28 28" /> */}
      </span>
      <div className="gap-8x flex flex-col">
        {title && <h5 className="text-font-error heading-b5">{title}</h5>}
        <p className="body-base text-error-400 ">{description}</p>
      </div>
      <div className="gap-16x flex w-full">
        <Button  onPress={close} className="flex-1">
          لغو و بازگشت
        </Button>
        <Button onPress={handleSubmit} color="error" className="flex-1">
          {confirmButtonText}
        </Button>
      </div>
    </Modal>
  );
});

ConfirmationModal.displayName = "ConfirmationModal";
export default ConfirmationModal;
