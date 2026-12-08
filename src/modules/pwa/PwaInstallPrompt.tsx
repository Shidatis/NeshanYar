"use client";

import Image from "next/image";
import { useState } from "react";
import { IconDownload, IconHome, IconPhone } from "icons";
import Button from "st/components/Button";
import Checkbox from "st/components/Form/Checkbox";
import { ResponsiveModal } from "st/components/Modal";
import { usePwaInstallPrompt } from "./usePwaInstallPrompt";

const IosSteps = () => (
  <ol className="gap-12x body-base text-font-default pe-16x ps-20x flex list-decimal flex-col">
    <li>
      در نوار پایین Safari روی دکمه <span className="heading-b6">Share</span>{" "}
      (مربع با فلش رو به بالا) بزن.
    </li>
    <li>
      گزینه{" "}
      <span className="heading-b6 gap-4x inline-flex items-center">
        Add to Home Screen
        <IconHome className="size-4 shrink-0" />
      </span>{" "}
      را انتخاب کن.
    </li>
    <li>
      با زدن <span className="heading-b6">Add</span>، تابلویار مثل یک اپ روی
      صفحه اصلی موبایلت نصب می‌شود.
    </li>
  </ol>
);

const PwaInstallPrompt = () => {
  const { isOpen, platform, canPrompt, dismiss, install, setIsOpen } =
    usePwaInstallPrompt();
  const [neverShowAgain, setNeverShowAgain] = useState(false);

  const isIos = platform === "ios";

  const handleDismiss = () => dismiss(neverShowAgain);

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) handleDismiss();
        else setIsOpen(true);
      }}
      isDismissable
      modalName="PwaInstallPrompt"
      desktopModalClassName="w-[440px]"
    >
      <div className="gap-24x flex flex-col">
        <div className="gap-16x flex flex-col items-center text-center">
          <div className="bg-surface-brandSubtle rounded-12r relative size-16 overflow-hidden">
            <Image
              src="/images/favicon_io/android-chrome-192x192.png"
              alt="تابلویار"
              fill
              sizes="64px"
              className="object-cover"
            />
          </div>
          <div className="gap-8x flex flex-col">
            <h6 className="heading-b6">تابلویار را روی دستگاهت نصب کن</h6>
            <p className="body-base text-font-neutral">
              با نصب اپ، دسترسی سریع‌تری به داشبورد، مشتریان و فرصت‌های فروش
              داری — بدون نیاز به باز کردن مرورگر هر بار.
            </p>
          </div>
        </div>

        <div className="bg-surface-default gap-12x rounded-12r border-border-subtle p-16x flex flex-col border">
          {isIos ? (
            <>
              <div className="gap-8x flex items-center">
                <IconPhone className="text-font-brand shrink-0" />
                <span className="heading-6">نصب روی آیفون / آیپد</span>
              </div>
              <IosSteps />
            </>
          ) : (
            <div className="gap-8x flex items-start">
              <IconDownload className="text-font-brand mt-0.5 shrink-0" />
              <p className="body-base text-font-default text-start">
                با یک کلیک، تابلویار به صفحه اصلی یا منوی اپ‌های دستگاهت اضافه
                می‌شود و مثل یک برنامه عادی باز می‌گردد.
              </p>
            </div>
          )}
        </div>

        <Checkbox
          label="دیگر این پیام را نشان نده"
          value={neverShowAgain}
          onChange={setNeverShowAgain}
          size="md"
        />

        <div className="pt-12x gap-16x border-border-subtle flex flex-col-reverse border-t border-dashed sm:flex-row">
          <Button color="ghost" className="w-full" onPress={handleDismiss}>
            فعلاً نه
          </Button>
          {isIos ? (
            <Button className="w-full" onPress={handleDismiss}>
              متوجه شدم
            </Button>
          ) : (
            <Button
              className="w-full"
              iconLeft={<IconDownload />}
              onPress={install}
              isDisabled={!canPrompt}
            >
              نصب اپلیکیشن
            </Button>
          )}
        </div>
      </div>
    </ResponsiveModal>
  );
};

export default PwaInstallPrompt;
