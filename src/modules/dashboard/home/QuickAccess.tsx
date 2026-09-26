import DashboardCard from "@/components/DashboardCard";
import React from "react";
import { IconAdd, IconPlay, IconWalletMoney } from "icons";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";

const QuickAccess = () => {
  return (
    <div className="gap-24x col-span-2 flex flex-col p-24x md:p-0 lg:order-2 lg:col-span-1 lg:h-full">
      {/* Mobile: title outside (282:17588) */}
      <h5 className="heading-b5 text-font-default md:hidden">
        دسترسی‌های سریع
      </h5>

      <DashboardCard
        className={cn(
          "gap-16x rounded-16r flex flex-col p-0 md:p-24x lg:h-full",
          "bg-transparent md:bg-surface-default",
        )}
      >
        {/* Tablet/Desktop: title inside (64:6805 / 282:10386) */}
        <h5 className="heading-b5 text-font-default hidden text-start md:block">
          دسترسی‌های سریع
        </h5>

        {/* Desktop / Tablet: 2-col grid + full-width accent */}
        <div className="gap-16x hidden w-full flex-col md:flex">
          <div className="gap-16x flex w-full">
            <Button className="flex-1" color="primary" iconLeft={<IconAdd />}>
              افزودن مشتری جدید
            </Button>
            <Button
              className="flex-1"
              variant="outlined"
              color="primary"
              iconLeft={<IconAdd />}
            >
              ثبت سفارش
            </Button>
          </div>
          <div className="gap-16x flex w-full">
            <Button className="flex-1" color="secondary" iconLeft={<IconAdd />}>
              افزودن پروژه جدید
            </Button>
            <Button
              className="flex-1"
              variant="outlined"
              color="secondary"
              iconLeft={<IconWalletMoney />}
            >
              دریافت وام
            </Button>
          </div>
          <Button
            className="w-full"
            variant="outlined"
            color="accent"
            iconLeft={<IconPlay />}
          >
            فیلم‌های آموزشی
          </Button>
        </div>

        {/* Mobile: stacked full-width buttons (282:17588) */}
        <div className="gap-12x flex w-full flex-col md:hidden">
          <Button
            className="w-full"
            variant="outlined"
            color="accent"
            iconLeft={<IconPlay />}
          >
            فیلم‌های آموزشی
          </Button>
          <Button className="w-full" color="primary" iconLeft={<IconAdd />}>
            افزودن مشتری جدید
          </Button>
          <Button className="w-full" color="secondary" iconLeft={<IconAdd />}>
            افزودن پروژه جدید
          </Button>
          <Button
            className="w-full"
            variant="outlined"
            color="primary"
            iconLeft={<IconAdd />}
          >
            ثبت سفارش
          </Button>
          <Button
            className="w-full"
            variant="outlined"
            color="secondary"
            iconLeft={<IconWalletMoney />}
          >
            دریافت وام
          </Button>
        </div>
      </DashboardCard>
    </div>
  );
};

export default QuickAccess;
