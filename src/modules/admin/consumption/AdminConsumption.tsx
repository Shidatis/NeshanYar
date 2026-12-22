"use client";

import { IconRefresh } from "icons";
import AdminConsumptionFilters from "./AdminConsumptionFilters";
import AdminConsumptionKpis from "./AdminConsumptionKpis";
import AdminConsumptionTable from "./AdminConsumptionTable";

const AdminConsumption = () => {
  return (
    <div className="p-16x gap-16x grid">
      <div className="gap-8x flex flex-col">
        <div className="gap-8x flex items-center">
          <IconRefresh />
          <span className="heading-b5">مدیریت مصرف هوش مصنوعی</span>
        </div>
        <p className="body-base">
          پایش لحظه‌ای مصرف توکن‌ها، سهمیه کاربران و هزینه مدل‌های AI
        </p>
      </div>
      <AdminConsumptionKpis />
      <AdminConsumptionFilters />
      <AdminConsumptionTable />
    </div>
  );
};

export default AdminConsumption;
