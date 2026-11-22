"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Modal from "st/components/Modal/Modal";
import { DownSheet } from "st/components/Modal/Sheet/DownSheet";
import {
  useDashboardChildLayerStore,
  type DashboardChildLayerItem,
  type DashboardChildLayerSize,
} from "st/store/dashboardChildLayer";
import { useIsChildLayerMobile } from "./useDashboardChildLayer";

type DashboardChildLayerHostProps = {
  slotEl: HTMLElement | null;
};

const DESKTOP_SIZE_CLASS: Record<DashboardChildLayerSize, string> = {
  md: "w-[560px] max-w-[92vw]",
  lg: "w-[960px] max-w-[94vw]",
};

// دسکتاپ: همه لایه‌ها در یک Modal | موبایل: صفحه‌ها در اسلات، پیگیری‌ها در DownSheet/Modal
const DashboardChildLayerHost = ({ slotEl }: DashboardChildLayerHostProps) => {
  const pathname = usePathname();
  const isMobile = useIsChildLayerMobile();

  const stack = useDashboardChildLayerStore((s) => s.stack);
  const clear = useDashboardChildLayerStore((s) => s.clear);
  const pop = useDashboardChildLayerStore((s) => s.pop);
  const remove = useDashboardChildLayerStore((s) => s.remove);

  const previousPathname = useRef(pathname);

  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    clear();
  }, [pathname, clear]);

  if (stack.length === 0) return null;

  const renderEntry = (entry: DashboardChildLayerItem) =>
    entry.render({
      id: entry.id,
      close: () => remove(entry.id),
      closeAll: clear,
    });

  const renderLayers = (entries: DashboardChildLayerItem[]) => (
    <div className="relative min-h-full">
      {entries.map((entry, index) => {
        const isTop = index === entries.length - 1;
        return (
          <div
            key={entry.id}
            className={isTop ? "bg-surface-defaultWhite min-h-full" : "hidden"}
            aria-hidden={!isTop}
          >
            {renderEntry(entry)}
          </div>
        );
      })}
    </div>
  );

  if (isMobile) {
    const pages = stack.filter((entry) => entry.kind !== "action");
    const actions = stack.filter((entry) => entry.kind === "action");

    return (
      <>
        {pages.length > 0 && slotEl
          ? createPortal(renderLayers(pages), slotEl)
          : null}
        {actions.map((entry) => {
          const onOpenChange = (open: boolean) => {
            if (!open) remove(entry.id);
          };

          if (entry.mobilePresentation === "modal") {
            return (
              <Modal
                key={entry.id}
                isOpen
                onOpenChange={onOpenChange}
                isDismissable
                modalName={entry.title ?? "پیگیری"}
                modalClassName="p-24x w-[580px] max-w-[90vw]"
              >
                {renderEntry(entry)}
              </Modal>
            );
          }

          return (
            <DownSheet
              key={entry.id}
              isOpen
              onOpenChange={onOpenChange}
              modalName={entry.title ?? "پیگیری"}
            >
              {renderEntry(entry)}
            </DownSheet>
          );
        })}
      </>
    );
  }

  const top = stack[stack.length - 1];

  return (
    <Modal
      isOpen
      onOpenChange={(open) => {
        if (open) return;
        // Esc یا کلیک بیرون: یک مرحله برگشت
        if (stack.length > 1) pop();
        else clear();
      }}
      isDismissable
      modalName={top?.title ?? "لایه داشبورد"}
      modalClassName={DESKTOP_SIZE_CLASS[top?.size ?? "md"]}
    >
      {renderLayers(stack)}
    </Modal>
  );
};

export default DashboardChildLayerHost;
