"use client";

import { IconArrowLeft } from "icons";
import { useEffect, useId, useRef, type ReactNode } from "react";
import Button from "st/components/Button";
import { DownSheet } from "st/components/Modal";
import { useDashboardChildLayerStore } from "st/store/dashboardChildLayer";
import { useIsChildLayerMobile } from "./useDashboardChildLayer";

type ChildLayerSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  sheetId?: string;
  modalName?: string;
};

// نسخه اعلانی پیگیری کوتاه: موبایل DownSheet، دسکتاپ داخل همان Modal
const ChildLayerSheet = ({
  isOpen,
  onOpenChange,
  children,
  sheetId,
  modalName = "پیگیری",
}: ChildLayerSheetProps) => {
  const reactId = useId();
  const id = sheetId ?? `child-sheet-${reactId}`;
  const isMobile = useIsChildLayerMobile();

  const push = useDashboardChildLayerStore((s) => s.push);
  const remove = useDashboardChildLayerStore((s) => s.remove);
  const inStack = useDashboardChildLayerStore((s) =>
    s.stack.some((entry) => entry.id === id),
  );

  const childrenRef = useRef(children);
  const onOpenChangeRef = useRef(onOpenChange);
  const wasPushedRef = useRef(false);

  useEffect(() => {
    childrenRef.current = children;
  }, [children]);

  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  }, [onOpenChange]);

  useEffect(() => {
    if (isMobile) return;

    if (isOpen) {
      push({
        id,
        kind: "action",
        title: modalName,
        render: () => (
          <div className="gap-16x flex flex-col">
            <Button
              color="ghost"
              className="bg-surface-subtle w-full"
              position="start"
              iconLeft={<IconArrowLeft />}
              onPress={() => onOpenChangeRef.current(false)}
            >
              بازگشت
            </Button>
            {childrenRef.current}
          </div>
        ),
      });
      return;
    }

    wasPushedRef.current = false;
    remove(id);
  }, [isMobile, isOpen, id, modalName, push, remove]);

  // اگر Host آیتم را حذف کرد، وضعیت بسته گزارش شود
  useEffect(() => {
    if (isMobile || !isOpen) return;
    if (inStack) {
      wasPushedRef.current = true;
      return;
    }
    if (wasPushedRef.current) {
      wasPushedRef.current = false;
      onOpenChangeRef.current(false);
    }
  }, [isMobile, isOpen, inStack]);

  useEffect(() => {
    if (isMobile) return;
    return () => remove(id);
  }, [isMobile, id, remove]);

  if (!isMobile) return null;

  return (
    <DownSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      modalName={modalName}
    >
      {children}
    </DownSheet>
  );
};

export default ChildLayerSheet;
