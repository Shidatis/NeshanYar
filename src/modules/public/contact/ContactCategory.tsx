import InfoCard from "@/components/InfoCard";
import SectionTitle from "@/components/SectionTitle";
import {
  IconBug,
  IconCourseUp,
  IconQuestionCircle,
  IconUsersGroupRounded,
} from "icons";
import React from "react";

const items = [
  {
    icon: IconQuestionCircle,
    title: "سؤال درباره امکانات تابلویار",
    description:
      "اگر می‌خواهی بدانی تابلویار چطور به مدیریت مشتریان، فرصت‌های فروش و پروژه‌ها کمک می‌کند، سؤالت را برای ما بفرست.",
  },
  {
    icon: IconBug,
    title: "گزارش مشکل یا خطای فنی",
    description:
      "اگر هنگام استفاده از محصول با خطا یا عملکرد غیرمنتظره‌ای مواجه شدی، جزئیات مشکل را ثبت کن تا بررسی آن آسان‌تر شود.",
  },
  {
    icon: IconCourseUp,
    title: "پیشنهاد برای بهتر شدن محصول",
    description:
      "تجربه استفاده‌ات برای ما ارزشمند است. پیشنهادها و نیازهایی را که فکر می‌کنی می‌توانند تابلویار را کاربردی‌تر کنند، با ما در میان بگذار.",
  },
  {
    icon: IconUsersGroupRounded,
    title: "همکاری و ارتباطات تجاری",
    description:
      "اگر پیشنهادی برای همکاری یا توسعه ارتباطات تجاری داری، از طریق فرم تماس با ما در ارتباط باش.",
  },
];

const ContactCategory = () => {
  return (
    <section className="py-40x lg:py-96x bg-surface-brand-gradient">
      <div className="gap-40x home-section-x flex flex-col ">
        <div className="gap-24x flex flex-col">
          <h6 className="heading-b6 text-font-brand">دسته‌بندی‌ها</h6>
          <SectionTitle>در چه زمینه‌هایی می‌توانیم کمکتان کنیم؟</SectionTitle>
          <p className="body-base">
            فرقی نمی‌کند سؤال داشته باشی یا بخواهی مشکلی را گزارش کنی؛ می‌توانی
            درخواستت را متناسب با موضوع آن با ما در میان بگذاری.
          </p>
        </div>
        <div className="gird-cols-1 gap-16x grid sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it) => (
            <InfoCard
              key={it.title}
              title={it.title}
              description={it.description}
              icon={<it.icon width={32} height={32} />}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ContactCategory;
