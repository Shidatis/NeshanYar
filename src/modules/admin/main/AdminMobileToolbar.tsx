"use client";

import BrandSwitcher from "st/components/BrandSwitcher";

/** Mobile-only colour switcher row, like the first row of DashboardMobileToolbar (no search). */
const AdminMobileToolbar = () => (
  <div className="border-border-subtle border-b md:hidden">
    <div className="bg-surface-defaultWhite px-16x pb-16x">
      <BrandSwitcher className="w-full" />
    </div>
  </div>
);

export default AdminMobileToolbar;
