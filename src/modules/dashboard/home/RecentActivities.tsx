"use client";
import DashboardCard from "@/components/DashboardCard";
import { IconDialog } from "icons";
import { useRouter } from "next/navigation";
import Button from "st/components/Button";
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
  // if (!ACTIVITIES.length) return null;
  const router = useRouter();
  return (
    <div
      className={cn(
        "gap-24x p-24x order-6 col-span-2 flex flex-col lg:col-span-6",
        "bg-surface-default",
        "md:bg-transparent md:p-0",
      )}
    >
      <div className="flex flex-row items-center justify-between md:hidden">
        <h5 className="heading-b5 text-font-default">فعالیت‌های اخیر</h5>
        <span className="relative inline-flex">
          <Button
            variant="default"
            color="secondary"
            size="lg"
            shape="rounded"
            iconLeft={<IconDialog />}
            onPress={() => router.push("/dashboard/chat")}
          >
            گفتگو‌ها
          </Button>
          <span
            aria-hidden="true"
            className="body-xs text-font-accent border-border-accent bg-surface-accentSubtle pointer-events-none absolute -start-1 -top-4 flex size-7 items-center justify-center rounded-full border-2 leading-none font-bold"
          >
            3
          </span>
        </span>
      </div>
      <DashboardCard
        className={cn(
          "gap-16x rounded-16r p-24x md:p-24x flex flex-col",
          "bg-surface-defaultWhite",
          "md:bg-surface-default",
        )}
      >
        <div className="hidden flex-row items-center justify-between md:flex">
          <h5 className="heading-b5 text-font-default  w-full text-start ">
            فعالیت‌های اخیر
          </h5>
          <span className="relative inline-flex">
            <Button
              variant="default"
              color="secondary"
              size="lg"
              shape="rounded"
              iconLeft={<IconDialog />}
              onPress={() => router.push("/dashboard/chat")}
            >
              گفتگو‌ها
            </Button>
            <span
              aria-hidden="true"
              className="body-xs text-font-accent border-border-accent bg-surface-accentSubtle pointer-events-none absolute -start-1 -top-4 flex size-7 items-center justify-center rounded-full border-2 leading-none font-bold"
            >
              3
            </span>
          </span>
        </div>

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
