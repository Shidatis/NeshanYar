import { IconGolf, IconTarget } from "icons";
import Link from "next/link";
import React from "react";
import Button from "st/components/Button";
import MissionCard from "./MissionCard";

const OurMission = () => {
  return (
    <section className="bg-surface-default py-48x lg:py-94x">
      <div className="gap-40x  home-section-x flex flex-col lg:flex-row  lg:items-center">
        <div className="gap-24x flex basis-[36%] flex-col">
          <h6 className="heading-b6 text-font-brand">چرایی و مسیر ما</h6>
          <div className="gap-8x flex flex-col">
            <h5 className="heading-b5">
              ساده‌تر کردن مدیریت فروش و مشتریان در صنعت تابلوسازی
            </h5>
            <div className="from-primary-500 to-primary-700 h-[6px] w-10 rounded-full bg-linear-to-r" />
          </div>
          <p className="body-base">
            تابلویار با یک هدف روشن پیش می‌رود: کمک به تابلوسازها برای مدیریت
            منظم‌تر ارتباطات و تصمیم‌گیری با دیدی بهتر.
          </p>
          <Link href="/dashboard">
            <Button shape="rounded">ورود به تابلویار</Button>
          </Link>
        </div>
        <div className="gap-16x flex basis-[64%] flex-col sm:flex-row">
          <MissionCard
            icon={<IconGolf />}
            title="چشم‌انداز ما"
            description="کمک به شکل‌گیری کسب‌وکارهایی منظم‌تر، آگاه‌تر و آماده رشد؛ جایی که ارتباط با مشتریان، فرصت‌های فروش و روند اجرای پروژه‌ها با وضوح بیشتری مدیریت می‌شوند."
          />
          <MissionCard
            icon={<IconTarget />}
            title="مأموریت ما"
            description="در دسترس قرار دادن ابزارهای کاربردی و متناسب با نیازهای واقعی کسب‌وکارهای تابلوسازی؛ برای ثبت اطلاعات، پیگیری مشتریان، مدیریت فرصت‌های فروش و نظارت بر پروژه‌ها، بدون پیچیدگی‌های غیرضروری."
          />
        </div>
      </div>
    </section>
  );
};

export default OurMission;
