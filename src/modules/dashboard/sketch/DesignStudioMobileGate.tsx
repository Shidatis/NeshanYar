"use client";

import { useRouter } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";
import Button from "st/components/Button";
import { useMediaQuery } from "st/hooks/useMediaQuery";
import { DESIGN_STUDIO_NON_DESKTOP_MEDIA } from "./designStudioAccess";

type Props = {
  children: ReactNode;
};

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

/**
 * Design Studio is desktop-only. Below Tailwind `xl` (1280px) — including
 * tablets — we block the editor instead of mounting SketchPage.
 */
const DesignStudioMobileGate = ({ children }: Props) => {
  const router = useRouter();
  const isNonDesktop = useMediaQuery(DESIGN_STUDIO_NON_DESKTOP_MEDIA);
  const hydrated = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  if (!hydrated) {
    return (
      <div className="bg-surface-defaultWhite flex h-full min-h-0 items-center justify-center" />
    );
  }

  if (isNonDesktop) {
    return (
      <div className="bg-surface-defaultWhite gap-16x p-24x flex h-full min-h-0 flex-col items-center justify-center text-center">
        <h5 className="heading-b5 text-font-default">
          استودیو طراحی فقط روی دسکتاپ در دسترس است
        </h5>
        <p className="body-base text-font-neutral max-w-sm">
          این صفحه روی موبایل و تبلت پشتیبانی نمی‌شود. لطفاً از رایانه استفاده
          کنید.
        </p>
        <Button color="primary" onPress={() => router.push("/dashboard")}>
          بازگشت به داشبورد
        </Button>
      </div>
    );
  }

  return children;
};

export default DesignStudioMobileGate;
