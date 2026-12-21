"use client";

import AppearanceSettingsButton from "@/modules/dashboard/main/AppearanceSettingsButton";

const AdminMobileToolbar = () => (
  <div className="border-border-subtle border-b md:hidden">
    <div className="bg-surface-defaultWhite px-16x pb-16x">
      <AppearanceSettingsButton variant="labeled" className="w-full" />
    </div>
  </div>
);

export default AdminMobileToolbar;
