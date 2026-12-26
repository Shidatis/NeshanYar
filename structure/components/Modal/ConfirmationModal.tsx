"use client";

import React, { forwardRef } from "react";
import { IconDangerTriangle } from "icons";
import { useModalController } from "st/hooks/ModalRef";
import Button from "../Button";
import Modal from "./Modal";
import { cn } from "st/utils/utils";

export type ConfirmationModalRef = {
  open: () => void;
  close: () => void;
  payload?: any;
};

interface IConfirmationModalProps {
  title?: string;
  titleClassName?: string;
  description: string;
  handleSubmit?: VoidFunction;
  confirmButtonText: string;
  cancelButtonText?: string;
  modalClassName?: string;
  isSubmiting?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const ConfirmationModal = forwardRef<
  ConfirmationModalRef,
  IConfirmationModalProps
>(
  (
    {
      title,
      titleClassName,
      description,
      handleSubmit,
      confirmButtonText,
      cancelButtonText = "لغو و بازگشت",
      modalClassName,
      isSubmiting,
      onOpenChange,
    },
    ref,
  ) => {
    const { isOpen, close } = useModalController({
      ref,
      onOpen: () => onOpenChange?.(true),
      onClose: () => onOpenChange?.(false),
    });

    const onConfirm = () => {
      handleSubmit?.();
    };

    return (
      <Modal
        isOpen={isOpen}
        onOpenChange={(open) => { if (!open) close(); }}
        modalName={title ?? confirmButtonText}
        modalClassName={modalClassName ?? "w-[580px] max-w-[90vw]"}
        overlayClassName="z-[140]"
        dialogClassName="items-center text-center"
      >
        <span className="bg-surface-defaultWhite border-border-error text-font-error rounded-10r p-8x flex items-center justify-center border">
          <IconDangerTriangle width={32} height={32} />
        </span>
        <div className="gap-16x flex w-full flex-col">
          {title ? (
            <h5 className={cn("heading-b5 text-font-default", titleClassName)}>
              {title}
            </h5>
          ) : null}
          <p className="body-base text-font-default">{description}</p>
        </div>
        <div className="gap-16x flex w-full flex-col-reverse sm:flex-row">
          <Button
            type="button"
            color="ghost"
            onPress={close}
            className="sm:flex-1"
          >
            {cancelButtonText}
          </Button>
          <Button
            color="error"
            onPress={onConfirm}
            className="sm:flex-1"
            isPending={isSubmiting}
          >
            {confirmButtonText}
          </Button>
        </div>
      </Modal>
    );
  },
);

ConfirmationModal.displayName = "ConfirmationModal";
export default ConfirmationModal;
