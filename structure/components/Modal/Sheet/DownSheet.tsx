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

interface SheetProps extends ModalOverlayProps {
  dialogClassName?: string;
  modalClassName?: string;
  overlayClassName?: string;
  modalName?: string;
}
const overlayStyles = tv({
  base: "sheet-overlay-down fixed inset-0 z-100 flex items-end justify-center",
});
const modalStyles = tv({
  base: "sheet-down p-24x pb-32x  w-full max-w-[90vw] max-h-[90vh] overflow-y-auto overflow-x-hidden",
});
const dialogStyles = tv({ base: "flex flex-col gap-24x w-full h-full " });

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
      className={cn(overlayStyles(), overlayClassName)}
      isDismissable={isDismissable}
    >
      {composeRenderProps(props.children, (children) => (
        <Modal className={cn(modalStyles(), modalClassName)}>
          <Dialog
            className={cn(dialogStyles(), dialogClassName)}
            aria-label={modalName}
          >
            <div className="h-2x rounded-8 w-37.5 self-center bg-neutral-300" />
            {children}
          </Dialog>
        </Modal>
      ))}
    </ModalOverlay>
  );
}
