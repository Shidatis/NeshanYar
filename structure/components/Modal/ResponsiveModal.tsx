"use client";

import Modal from "./Modal";
import { DownSheet } from "./Sheet/DownSheet";
import type { IModalProps } from "st/types/elementTypes";
import { useBreakpoint } from "../Table/hook/tableHook";
import type { Breakpoint } from "../Table/types/Table.types";
import { cn } from "st/utils/utils";

export type ResponsiveModalProps = IModalProps & {
  sheetBreakpoints?: Breakpoint[];

  sheetDialogClassName?: string;
  sheetModalClassName?: string;
  sheetOverlayClassName?: string;

  desktopDialogClassName?: string;
  desktopModalClassName?: string;
  desktopOverlayClassName?: string;
};

export function ResponsiveModal({
  sheetBreakpoints = ["xs", "sm"],
  dialogClassName,
  modalClassName,
  overlayClassName,
  sheetDialogClassName,
  sheetModalClassName,
  sheetOverlayClassName,
  desktopDialogClassName,
  desktopModalClassName,
  desktopOverlayClassName,
  ...props
}: ResponsiveModalProps) {
  const breakpoint = useBreakpoint();
  const useSheet = sheetBreakpoints.includes(breakpoint);

  if (useSheet) {
    return (
      <DownSheet
        {...props}
        dialogClassName={cn(dialogClassName, sheetDialogClassName)}
        modalClassName={cn(modalClassName, sheetModalClassName)}
        overlayClassName={cn(overlayClassName, sheetOverlayClassName)}
      />
    );
  }

  return (
    <Modal
      {...props}
      dialogClassName={cn(dialogClassName, desktopDialogClassName)}
      modalClassName={cn(modalClassName, desktopModalClassName)}
      overlayClassName={cn(overlayClassName, desktopOverlayClassName)}
    />
  );
}

export default ResponsiveModal;
