"use client";

import { IconPulse } from "icons";
import AdminUserConsumptionFilters from "./AdminUserConsumptionFilters";
import AdminUserConsumptionKpis from "./AdminUserConsumptionKpis";
import AdminUserConsumptionTable from "./AdminUserConsumptionTable";

const AdminUserConsumption = () => {
  return (
    <div className="p-16x gap-16x grid">
      <div className="gap-8x flex flex-col">
        <div className="gap-8x flex items-center">
          <IconPulse />
          <span className="heading-b5">مدیریت و پایش مصرف کاربران</span>
        </div>
        <p className="body-base">
          بررسی میزان استفاده کاربران از امکانات تابلویار
        </p>
      </div>
      <AdminUserConsumptionKpis />
      <AdminUserConsumptionFilters />
      <AdminUserConsumptionTable />
    </div>
  );
};

export default AdminUserConsumption;
