"use client";

import KpiCard from "@/components/KpiCard";

/** KPI cards left empty until summary wiring is confirmed. */
const FinancialTransactionsKpis = () => {
  return (
    <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
      <KpiCard
        title="موجودی کیف پول"
        value={undefined}
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="تراکنش‌های انجام شده"
        value={undefined}
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="تراکنش‌های ناموفق"
        value={undefined}
        color="white"
        variant="outlined"
        className="sm:col-span-2 lg:col-span-1"
      />
    </div>
  );
};

export default FinancialTransactionsKpis;
