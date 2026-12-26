"use client";

import { cn } from "st/utils/utils";
import {
  Dialog,
  Modal as ReactAriaModal,
  ModalOverlay,
  composeRenderProps,
} from "react-aria-components";
import type { IModalProps } from "st/types/elementTypes";
import { tv } from "tailwind-variants";
import "./Modal.css";

const overlayStyles = tv({
  base: "modal-overlay fixed inset-0 z-100 flex items-center justify-center",
});

const modalStyles = tv({
  base: "modal-panel bg-surface-defaultWhite p-32x rounded-xl md:rounded-2xl shadow-sm outline-none w-full max-w-[90vw] max-h-[90vh] overflow-y-auto overflow-x-hidden scroll-stable",
});

const dialogStyles = tv({
  base: "w-full h-fit max-h-full flex flex-col gap-24x outline-none",
});

const Modal: React.FC<IModalProps> = ({
  dialogClassName,
  modalClassName,
  overlayClassName,
  isDismissable = true,
  modalName,
  ...props
}) => {
  return (
    <ModalOverlay
      {...props}
      UNSTABLE_deferUntilEntered
      data-react-aria-top-layer={true}
      className={cn(overlayStyles(), overlayClassName)}
      isDismissable={isDismissable}
    >
      {composeRenderProps(props.children, (children) => (
        <ReactAriaModal className={cn(modalStyles(), modalClassName)}>
          <Dialog
            className={cn(dialogStyles(), dialogClassName)}
            aria-label={modalName}
          >
            {children}
          </Dialog>
        </ReactAriaModal>
      ))}
    </ModalOverlay>
  );
};

export default Modal;
