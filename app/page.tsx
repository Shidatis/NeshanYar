"use client";

import DashboardSidebar from "@/modules/dashboard/main/DashboardSidebar";

export default function Page() {

  return (
    <div className="grid w-full max-w-2xl grid-cols-2 gap-8">
      <DashboardSidebar />
    </div>
  );
}