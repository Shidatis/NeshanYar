"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { IconClose } from "icons";
import Button from "st/components/Button";
import { useCartSnackbarStore } from "st/store/cartSnackbar";
import { AllTab } from "st/constants/tabular";

const AUTO_DISMISS_MS = 4500;

const CartSnackbar = () => {
  const router = useRouter();
  const { open, productName, hide } = useCartSnackbarStore();

  useEffect(() => {
    if (!open) return;

    const timer = window.setTimeout(() => {
      hide();
    }, AUTO_DISMISS_MS);

    return () => window.clearTimeout(timer);
  }, [open, productName, hide]);

  if (!open) return null;

  return (
    <div
      className="bottom-24x left-24x animate-in fade-in slide-in-from-bottom-2 fixed z-200 flex max-w-[min(560px,calc(100vw-48px))] duration-300"
      role="status"
      aria-live="polite"
    >
      <div className="bg-surface-defaultWhite rounded-12r gap-16x p-12x flex w-full flex-col items-center justify-between border border-[#9ED8D8] shadow-sm sm:flex-row">
        <div className="gap-2x flex items-center">
          <Button
            type="button"
            color="ghost"
            variant="default"
            shape="default"
            iconOnly
            size="sm"
            className="shrink-0 bg-transparent text-[#075F5F] hover:bg-transparent"
            icon={<IconClose width={20} height={20} />}
            aria-label="بستن"
            onPress={hide}
          />
          <p className="body-base min-w-0 flex-1 text-right text-[#075F5F]">
            {`محصول ${productName} به سبد خرید شما اضافه شد.`}
          </p>
        </div>
        <Button
          type="button"
          color="primary"
          size="md"
          className="shrink-0 bg-[#0C9E9E] whitespace-nowrap"
          onPress={() => {
            hide();
            router.push(AllTab.shoppingCart.link);
          }}
        >
          مشاهده سبد خرید
        </Button>
      </div>
    </div>
  );
};

export default CartSnackbar;
