"use client";

import { IconArrowLeft, IconClose } from "icons";
import type { ReactNode } from "react";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";
import { useIsChildLayerMobile } from "./useDashboardChildLayer";

type ChildLayerPanelProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  variant?: "page" | "action";
  onDismiss?: () => void;
  backLabel?: string;
  onBack?: () => void;
  mobileTop?: ReactNode;
  footer?: ReactNode;
  footerClassName?: string;
  className?: string;
  children?: ReactNode;
};

// قالب مشترک پنل‌ها: هدر (عنوان + بستن)، دکمه بازگشت موبایل و فوتر
const ChildLayerPanel = ({
  title,
  subtitle,
  variant = "page",
  onDismiss,
  backLabel,
  onBack,
  mobileTop,
  footer,
  footerClassName,
  className,
  children,
}: ChildLayerPanelProps) => {
  const isMobile = useIsChildLayerMobile();
  const isMobilePage = isMobile && variant === "page";

  return (
    <div
      className={cn(
        "gap-24x flex flex-col",
        isMobilePage ? "p-16x" : "p-0",
        className,
      )}
    >
      {isMobilePage && mobileTop ? (
        // نوار اکشن چسبان بالای صفحه در موبایل (با سایه)
        <div className="bg-surface-defaultWhite -mx-16x -mt-16x px-16x py-12x sticky top-0 z-20 shadow-md">
          {mobileTop}
        </div>
      ) : null}

      {isMobilePage && backLabel && onBack ? (
        <Button
          color="ghost"
          className=" w-full"
          // position="start"
          iconLeft={<IconArrowLeft />}
          onPress={onBack}
        >
          {backLabel}
        </Button>
      ) : null}

      <div className="gap-12x flex items-start justify-between">
        <div className="gap-4x flex min-w-0 flex-1 flex-col">
          <h5 className="heading-b5 text-font-default">{title}</h5>
          {subtitle ? (
            <p className="body-base text-font-neutral">{subtitle}</p>
          ) : null}
        </div>
        {!isMobile && onDismiss ? (
          <Button
            color="ghost"
            shape="rounded"
            size="md"
            iconOnly
            className="bg-surface-subtle size-40x shrink-0 p-0"
            icon={<IconClose />}
            onPress={onDismiss}
            aria-label="بستن"
          />
        ) : null}
      </div>

      {children}

      {footer ? (
        <div
          className={cn(
            "border-border-subtle pt-16x gap-12x flex flex-col border-t border-dashed sm:flex-row",
            footerClassName,
          )}
        >
          {footer}
        </div>
      ) : null}
    </div>
  );
};

export default ChildLayerPanel;
