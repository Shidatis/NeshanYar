import DashboardCard from "@/components/DashboardCard";
import React from "react";
import { cn } from "st/utils/utils";

const ACTIVITIES = [
  // {
  //   title: "نسخه جدید طرح برای پروژه آریا ثبت شد",
  //   time: "۱۰ دقیقه پیش · علی رضایی",
  // },
  // {
  //   title: "پیش‌فاکتور شماره ۱۲۴ برای مشتری ارسال شد",
  //   time: "۴۵ دقیقه پیش · علی رضایی",
  // },
  // {
  //   title: "پرداخت ۳۰ میلیون تومان ثبت شد",
  //   time: "۲ ساعت پیش · مریم احمدی",
  // },
  // {
  //   title: "وضعیت پروژه روما از طراحی به قیمت‌گذاری تغییر کرد",
  //   time: "۳ ساعت پیش · علی رضایی",
  // },
];

const RecentActivities = () => {
  if (!ACTIVITIES.length) return null;
  return (
    <div
      className={cn(
        "gap-24x p-24x order-6 col-span-2 flex flex-col lg:col-span-6",
        "bg-surface-default",
        "md:bg-transparent md:p-0",
      )}
    >
      <h5 className="heading-b5 text-font-default md:hidden">
        فعالیت‌های اخیر
      </h5>

      <DashboardCard
        className={cn(
          "gap-16x rounded-16r p-24x md:p-24x flex flex-col",
          "bg-surface-defaultWhite",
          "md:bg-surface-default",
        )}
      >
        <h5 className="heading-b5 text-font-default hidden w-full text-start md:block">
          فعالیت‌های اخیر
        </h5>

        <div className="gap-12x flex w-full flex-col">
          {ACTIVITIES.map((item, index) => (
            <div key={item.title} className="flex w-full flex-col">
              <div className="gap-8x flex flex-col text-start">
                <p className="heading-5 text-font-default">{item.title}</p>
                <p className="body-base text-font-neutral">{item.time}</p>
              </div>
              {index < ACTIVITIES.length - 1 && (
                <div className="border-border-subtle mt-12x w-full border-t" />
              )}
            </div>
          ))}
        </div>
      </DashboardCard>
    </div>
  );
};

export default RecentActivities;
