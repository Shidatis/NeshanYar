"use client";

import WalletMenu from "@/modules/dashboard/wallet/WalletMenu";
import BrandSwitcher from "st/components/BrandSwitcher";
import DashboardSearch from "./DashboardSearch";

const DashboardMobileToolbar = () => (
  <div className="divide-border-subtle border-border-subtle flex flex-col divide-y border-b md:hidden">
    <div className="bg-surface-defaultWhite gap-8x px-16x pb-16x flex">
      <WalletMenu className="min-w-0 flex-1" triggerClassName="w-full" />
      <BrandSwitcher className="min-w-0 flex-1" />
    </div>
    <div className="bg-surface-default p-16x">
      <DashboardSearch withButton />
    </div>
  </div>
);

export default DashboardMobileToolbar;
