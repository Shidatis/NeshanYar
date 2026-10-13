import KpiCard from "@/components/KpiCard";

const PerformaInvoicesKpis = () => {
  return (
    <div className="gap-16x px-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        title="مجموع پیش‌فاکتورها"
        description="همه پیش‌فاکتورهای ثبت شده"
        variant="outlined"
        color="white"
      />
      <KpiCard
        title="منتظر پاسخ"
        description="۱۲ پیش‌فاکتور در انتظار پاسخ وجود دارد"
        variant="outlined"
        color="white"
      />
      <KpiCard
        title="پیش‌نویس  ها"
        description="در صورت عدم نیاز به پیش‌نویس‌ها، آن‌ها را حذف کنید."
        variant="outlined"
        color="white"
      />
      <KpiCard
        title="منقضی شده‌ها"
        description="پیش‌فاکتورهایی که تاریخ آن‌ها گذشته است."
        variant="outlined"
        color="white"
      />
    </div>
  );
};

export default PerformaInvoicesKpis;
