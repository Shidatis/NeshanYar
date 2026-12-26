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
    title?: string;
    dialogId?: string;
  }
  const overlayStyles = tv({
    base: "sheet-overlay-left fixed inset-0 z-100",
  });
  const modalStyles = tv({
    base: "sheet-left p-24x overflow-y-auto overflow-x-hidden",
  });
  const dialogStyles = tv({ base: " flex flex-col gap-5x w-full h-full" });
  
  export function LeftSheet({
    dialogClassName,
    isDismissable = true,
    modalClassName,
    overlayClassName,
    modalName,
    dialogId,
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
        {composeRenderProps(props.children, (children) => (
          <Modal className={cn(modalStyles(), modalClassName)}>
            <Dialog
              id={dialogId}
              className={cn(dialogStyles(), dialogClassName)}
              aria-label={modalName}
            >
              {children}
            </Dialog>
          </Modal>
        ))}
      </ModalOverlay>
    );
  }
  