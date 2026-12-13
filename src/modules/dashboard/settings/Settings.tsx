"use client";

import { IconAdd, IconSettings } from "icons";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Key } from "react-stately";
import Button from "st/components/Button";
import RUnderlineTabs from "st/components/Tab/RUnderlineTabs";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import AccountSecurity from "./account-security/AccountSecurity";
import FormSettings from "./form-settings/FormSettings";
import NotificationSettings from "./notifications/NotificationSettings";
import AddCustomProductModal from "./product-pricing/AddCustomProductModal";
import ProductPricing from "./product-pricing/ProductPricing";

const SETTINGS_TABS = [
  "notifications",
  "account-security",
  "form-settings",
  "product-pricing",
] as const;

type SettingsTab = (typeof SETTINGS_TABS)[number];

const isSettingsTab = (value: string | null): value is SettingsTab =>
  !!value && (SETTINGS_TABS as readonly string[]).includes(value);

const readTabParam = (value: string | null): SettingsTab =>
  isSettingsTab(value) ? value : "notifications";

export default function Settings() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<SettingsTab>(() =>
    readTabParam(searchParams.get("tab")),
  );
  const isPricingTab = tab === "product-pricing";
  const isNotificationsTab = tab === "notifications";
  const isAccountSecurityTab = tab === "account-security";
  const isFormSettingsTab = tab === "form-settings";

  useEffect(() => {
    const next = readTabParam(searchParams.get("tab"));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTab((current) => (current === next ? current : next));
  }, [searchParams]);

  const changeTab = (key: Key) => {
    const nextTab = String(key);
    if (!isSettingsTab(nextTab)) return;
    setTab(nextTab);

    const next = new URLSearchParams(
      typeof window !== "undefined" ? window.location.search : "",
    );
    next.set("tab", nextTab);
    const qs = next.toString();
    window.history.replaceState(
      window.history.state,
      "",
      qs ? `?${qs}` : window.location.pathname,
    );
  };

  const addProductRef = useModalRef();
  const addButton = (
    <Button
      className="w-full sm:w-auto"
      iconLeft={<IconAdd />}
      onPress={() => addProductRef.current.open()}
    >
      افزودن محصول دلخواه
    </Button>
  );

  return (
    <>
      <div className="gap-16x p-16x text-font-default grid min-w-0 md:p-0">
        <header className="gap-8x flex flex-col">
          <h1 className="heading-b5 gap-8x flex items-center">
            <IconSettings aria-hidden="true" />
            {AllTab.settings.label}
          </h1>
          <p className="body-base">
            مدیریت حساب کاربری، اطلاعات کسب‌وکار و تنظیمات فضای کاری تابلویار
          </p>
        </header>
      </div>
      {isPricingTab ? (
        <div className="p-16x bg-surface-defaultWhite sticky top-0 z-50 shadow sm:hidden">
          {addButton}
        </div>
      ) : null}
      <div className="gap-16x p-16x text-font-default grid min-w-0 md:px-0">
        <RUnderlineTabs
          ariaLabel="بخش‌های تنظیمات"
          value={tab}
          defaultValue={"notifications"}
          onSelectChange={changeTab}
          tabPanelClassName="pt-16x"
          items={[
            {
              id: "notifications",
              label: "اعلان‌ها",
              render: <NotificationSettings enabled={isNotificationsTab} />,
            },
            {
              id: "account-security",
              label: "امنیت حساب",
              render: <AccountSecurity enabled={isAccountSecurityTab} />,
            },
            {
              id: "form-settings",
              label: "تنظیمات فرم‌ها",
              render: <FormSettings enabled={isFormSettingsTab} />,
            },
            {
              id: "product-pricing",
              label: "قیمت‌گذاری محصولات",
              render: (
                <ProductPricing addButton={addButton} enabled={isPricingTab} />
              ),
            },
          ]}
        />
      </div>
      <AddCustomProductModal ref={addProductRef} />
    </>
  );
}
