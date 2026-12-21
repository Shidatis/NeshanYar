"use client";
import DashboardCard from "@/components/DashboardCard";
import { cn } from "st/utils/utils";
import { useUserStore } from "st/store/user";
import { lastUpdate } from "st/utils/parser";

const RecentActivities = () => {
  const { user } = useUserStore();
  const ACTIVITIES = user?.recentActivities.slice(0, 5) ?? [];

  return (
    <div
      className={cn(
        "gap-24x p-24x col-span-2 flex flex-col",
        "bg-surface-dash-activity",
        "md:bg-transparent md:p-0",
        "lg:order-5 lg:col-span-3 lg:h-full",
      )}
    >
      <div className="flex flex-row items-center justify-between md:hidden">
        <h5 className="heading-b5 text-font-default">فعالیت‌های اخیر</h5>
      </div>
      <DashboardCard
        className={cn(
          "gap-16x rounded-16r p-24x md:p-24x flex flex-col",
          "bg-surface-defaultWhite",
          "md:bg-surface-dash-activity",
        )}
      >
        <div className="hidden flex-row items-center justify-between md:flex">
          <h5 className="heading-b5 text-font-default w-full text-start">
            فعالیت‌های اخیر
          </h5>
        </div>

        <div className="gap-12x flex w-full flex-col">
          {ACTIVITIES.map((item, index) => (
            <div key={index} className="flex w-full flex-col">
              <div className="gap-8x flex flex-col text-start">
                <p className="heading-5 text-font-default">{item.title}</p>
                <p className="body-base text-font-neutral">
                  {lastUpdate(new Date(item.createdAt))}
                </p>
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
