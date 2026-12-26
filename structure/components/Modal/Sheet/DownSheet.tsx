import { useRef, type ReactNode } from "react";
import {
  Dialog,
  Modal,
  ModalOverlay,
  composeRenderProps,
} from "react-aria-components";
import type { ModalOverlayProps } from "react-aria-components";
import "./Sheet.css";
import { cn } from "st/utils/utils";
import { tv } from "tailwind-variants";
import { useDragToDismiss } from "./useDragToDismiss";

interface SheetProps extends ModalOverlayProps {
  dialogClassName?: string;
  modalClassName?: string;
  overlayClassName?: string;
  modalName?: string;
}
const overlayStyles = tv({
  base: "sheet-overlay-down fixed inset-0 z-[120] flex items-end justify-center",
});
const modalStyles = tv({
  base: "sheet-down p-16x pb-32x max-h-[95vh] overflow-y-auto overflow-x-hidden overscroll-contain",
});
const dialogStyles = tv({ base: "flex flex-col gap-24x w-full h-full " });

type SheetModalProps = {
  onDismiss: () => void;
  isDismissable: boolean;
  modalClassName?: string;
  dialogClassName?: string;
  modalName?: string;
  children: ReactNode;
};

function SheetModal({
  onDismiss,
  isDismissable,
  modalClassName,
  dialogClassName,
  modalName,
  children,
}: SheetModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  useDragToDismiss(modalRef, onDismiss, isDismissable);

  return (
    <Modal ref={modalRef} className={cn(modalStyles(), modalClassName)}>
      <Dialog
        className={cn(dialogStyles(), dialogClassName)}
        aria-label={modalName}
      >
        <div className="h-2x rounded-8 w-37.5 self-center bg-surface-strong" />
        {children}
      </Dialog>
    </Modal>
  );
}

export function DownSheet({
  dialogClassName,
  isDismissable = true,
  modalClassName,
  overlayClassName,
  modalName,
  ...props
}: SheetProps) {
  return (
    <ModalOverlay
      {...props}
      UNSTABLE_deferUntilEntered
      data-react-aria-top-layer={true}
      className={cn(overlayStyles(), overlayClassName)}
      isDismissable={isDismissable}
    >
      {composeRenderProps(props.children, (children, { state }) => (
        <SheetModal
          onDismiss={state.close}
          isDismissable={isDismissable}
          modalClassName={modalClassName}
          dialogClassName={dialogClassName}
          modalName={modalName}
        >
          {children}
        </SheetModal>
      ))}
    </ModalOverlay>
  );
}
