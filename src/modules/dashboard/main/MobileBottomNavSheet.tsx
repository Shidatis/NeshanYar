"use client";

import { IconAltArrowLeft, IconClose } from "icons";
import type { ComponentType, ReactNode } from "react";
import {
  Dialog,
  Modal,
  ModalOverlay,
} from "react-aria-components";
import Button from "st/components/Button";
import {
  useModalController,
  type ModalRefType,
} from "st/hooks/ModalRef";
import type { SvgIcon } from "st/icons/icon.types";
import { cn } from "st/utils/utils";
import "./MobileBottomNavSheet.css";

const NAV_PANEL_BOTTOM =
  "bottom-[calc(4.625rem+var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)))]";

type MobileBottomNavSheetProps = {
  ref: ModalRefType;
  title: string;
  children: ReactNode;
  onOpenChange?: (open: boolean) => void;
};

export const MobileBottomNavSheet = ({
  ref,
  title,
  children,
  onOpenChange,
}: MobileBottomNavSheetProps) => {
  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: () => onOpenChange?.(true),
    onClose: () => onOpenChange?.(false),
  });

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) onOpenChange?.(false);
  };

  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      isDismissable
      className={cn(
        "mobile-nav-panel-overlay fixed inset-x-0 top-0 z-[105] flex items-end justify-center",
        NAV_PANEL_BOTTOM,
      )}
    >
      <Modal className="mobile-nav-panel mx-16x max-h-[calc(100%-1rem)] w-full overflow-x-hidden overflow-y-auto rounded-t-16r bg-surface-defaultWhite outline-none">
        <Dialog aria-label={title} className="flex flex-col outline-none">
          <div className="border-border-subtle px-16x py-12x flex items-center justify-between border-b">
            <h2 className="heading-b6 text-font-default">{title}</h2>
            <Button
              iconLeft={<IconClose />}
              color="ghost"
              variant="outlined"
              shape="rounded"
              aria-label="بستن"
              onPress={() => handleOpenChange(false)}
            />
          </div>
          <div className="px-16x pt-12x pb-16x flex flex-col">{children}</div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
};

export const SheetSectionTitle = ({ children }: { children: ReactNode }) => (
  <p className="heading-b6 text-font-default px-4x pt-8x pb-4x">{children}</p>
);

type SheetRowProps = {
  label: string;
  icon?: ComponentType<SvgIcon>;
  onPress: () => void;
  tone?: "default" | "error";
  trailing?: ReactNode;
};

export const SheetRow = ({
  label,
  icon: Icon,
  onPress,
  tone = "default",
  trailing,
}: SheetRowProps) => (
  <button
    type="button"
    onClick={onPress}
    className={cn(
      "body-base px-4x py-12x gap-8x flex w-full items-center text-start outline-none",
      tone === "error" ? "text-font-error" : "text-font-neutral",
    )}
  >
    {Icon ? (
      <Icon width={20} height={20} color="" className="shrink-0" />
    ) : null}
    <span className="min-w-0 flex-1">{label}</span>
    {trailing === undefined ? (
      <IconAltArrowLeft
        width={16}
        height={16}
        color=""
        className="text-font-neutral shrink-0"
      />
    ) : (
      trailing
    )}
  </button>
);

export const SheetDivider = () => (
  <div className="border-border-subtle my-4x border-t" />
);
