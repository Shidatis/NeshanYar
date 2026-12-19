"use client";

import ProactiveLogsFilters from "./ProactiveLogsFilters";
import ProactiveLogsTable from "./ProactiveLogsTable";

const ProactiveLogs = () => {
  return (
    <div className="p-16x gap-16x grid">
      <div className="gap-4x flex flex-col">
        <h1 className="heading-b5 text-font-default">لاگ فعالیت‌ها</h1>
        <p className="body-base text-font-neutral">
          سابقه فعالیت‌های کاربران برای بررسی دقیق‌تر مشکلات و مسیر انجام کار.
        </p>
      </div>

      <ProactiveLogsFilters />
      <ProactiveLogsTable />
    </div>
  );
};

export default ProactiveLogs;
