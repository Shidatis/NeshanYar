import KpiCard from "@/components/KpiCard";
import React from "react";

const AdminTicketKpis = () => {
  return (
    <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        title="مجموع تیکت‌ها"
        value="300"
        description="همه تیکت‌های ثبت شده"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="مجموع تیکت‌های باز"
        value="300"
        description="تیکت‌ها در جریان"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="تیکت‌های بحرانی"
        value="300"
        description="تیکت‌هایی که نیازمند پیگیری فوری هستند"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="تیکت‌های در انتظار پاسخ کاربر"
        value="300"
        description="تیکت‌هایی که کاربر باید پاسخ دهد"
        color="white"
        variant="outlined"
      />
    </div>
  );
};

export default AdminTicketKpis;
