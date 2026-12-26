import {
  Dialog,
  Modal,
  ModalOverlay,
  composeRenderProps,
} from "react-aria-components";
import type { ModalOverlayProps } from "react-aria-components";
import "./Sheet.css";
import { cn } from "st/utils/utils";

interface SheetProps extends ModalOverlayProps {
  dialogClassName?: string;
  sheetClassName?: string;
  SheetName?: string;
}

export function Sheet({
  dialogClassName,
  sheetClassName,
  SheetName,
  ...props
}: SheetProps) {
  return (
    <ModalOverlay
      {...props}
      UNSTABLE_deferUntilEntered
      data-react-aria-top-layer={true}
      className="sheet-overlay"
    >
      {composeRenderProps(props.children, (children) => (
        <Modal className={cn("sheet", sheetClassName)}>
          <Dialog
            className={cn("h-full w-full", dialogClassName)}
            aria-label={SheetName}
          >
            {children}
          </Dialog>
        </Modal>
      ))}
    </ModalOverlay>
  );
}
