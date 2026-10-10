"use client";

import BrandSwitcher from "st/components/BrandSwitcher";
import DashboardSearch from "./DashboardSearch";

const DashboardMobileToolbar = () => (
  <div className="divide-border-subtle border-border-subtle flex flex-col divide-y border-b md:hidden">
    <div className="bg-surface-defaultWhite px-16x pb-16x">
      <BrandSwitcher className="w-full" />
    </div>
    <div className="bg-surface-default p-16x">
      <DashboardSearch withButton />
    </div>
  </div>
);

export default DashboardMobileToolbar;
