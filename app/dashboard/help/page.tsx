import FrequentlyAskedQuestions from "@/modules/dashboard/help/FrequentlyAskedQuestions";
import HelpTabs from "@/modules/dashboard/help/HelpTabs";
import { IconHelpIcon, IconInfoCircle } from "icons";
import Link from "next/link";
import React from "react";
import Button from "st/components/Button";
import { SearchBar } from "st/components/Table";
import { AllTab } from "st/constants/tabular";

const page = () => {
  return (
    <>
      <div className="gap-16x p-16x flex flex-col">
        <div className="bg-surface-brandSubtle rounded-10r p-16x gap-16x flex justify-between">
          <div className="gap-28x flex flex-col">
            <div className="gap-8x flex flex-col">
              <div className="gap-8x flex items-center">
                <IconInfoCircle className="text-font-neutral" />
                <h2 className="heading-b5">چطور می‌تونیم کمکت کنیم؟</h2>
              </div>
              <p className="body-base">
                آموزش‌های کاربردی نشانیار رو اینجا پیدا کن؛ از ثبت اولین مشتری
                تا مدیریت فرصت‌های فروش، پروژه‌ها و گزارش‌ها.
              </p>
            </div>
            {/* <SearchBar /> */}
          </div>
          <IconHelpIcon width={69} height={132} className="h-full" />
        </div>

        <div className="py-16x gap-16x flex flex-col">
          <h5 className="heading-b5">راهنما بر اساس موضوع</h5>
          <p className="body-base">
            موضوع موردنظرت رو انتخاب کن و آموزش‌ها رو ببین.
          </p>
        </div>

        <HelpTabs />

        <div className="gap-16x flex flex-col-reverse  lg:flex-row">
          <div className="gap-16x flex grow flex-col">
            <FrequentlyAskedQuestions />
            <div className="border-border-brand rounded-16r p-24x gap-24x flex items-end justify-between border">
              <div className="gap-16x flex flex-col">
                <h5 className="heading-b5">پاسخ سؤالت رو پیدا نکردی؟</h5>
                <p className="body-base">
                  از بخش تیکت‌ها با تیم پشتیبانی تابلویار در ارتباط باش.
                </p>
              </div>
              <Link href={AllTab.tickets.link}>
                <Button>ثبت تیکت پشتیبانی</Button>
              </Link>
            </div>
          </div>
          <div className="rounded-16r bg-surface-brandSubtle p-24x gap-24x flex flex-col">
            <h5 className="text-font-brand heading-b5">
              شروع سریع با تابلویار
            </h5>
            <div className="gap-16x flex flex-col">
              {FAST_START_TABLOYAR.map((it, ix) => (
                <div key={it.title} className="gap-8x flex flex-col">
                  <div className="gap-8x flex items-center">
                    <div className="bg-surface-brandMuted flex h-[32px] w-[32px] items-center justify-center rounded-full">
                      <span className="heading-b6">{ix + 1}</span>
                    </div>
                    <h6 className="heading-b6">{it.title}</h6>
                  </div>
                  <p className="body-base">{it.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const FAST_START_TABLOYAR = [
  {
    title: "اطلاعات میزکارت رو تکمیل کن",
    desc: "نام کسب‌وکار و اعضای تیم رو تنظیم کن.",
  },
  {
    title: "اولین مشتری رو ثبت کن",
    desc: "اطلاعات تماس و سوابق مشتری رو یکجا نگه دار.",
  },
  {
    title: "فرصت فروش یا پروژه بساز",
    desc: "با توجه به وضعیت فروش، مسیر مناسب رو انتخاب کن.",
  },
  {
    title: "پیگیری‌ها رو برنامه‌ریزی کن",
    desc: "اقدام بعدی و زمان انجامش رو مشخص کن.",
  },
];

export default page;
