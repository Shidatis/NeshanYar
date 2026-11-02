"use client";
import { IconMagnifer } from "icons";
import { useState } from "react";
import Button from "st/components/Button";
import TextInput from "st/components/Form/TextInput";

const FaqHero = () => {
  const [value, setValue] = useState("");

  return (
    <section className="py-64x bg-[linear-gradient(135deg,var(--color-primary-100)_0%,var(--color-white)_30%,var(--color-white)_70%,var(--color-primary-100)_100%)]">
      <div className="home-section-x gap-32x flex flex-col items-center">
        <h4 className="heading-b4 text-font-brand">راهنمای تابلویار</h4>
        <div className="pb-8x relative">
          <h2 className="heading-b5">چطور می‌تونیم کمکت کنیم؟</h2>
          <span
            aria-hidden
            className="bg-accent-500 absolute bottom-0 left-1/2 h-[6px] w-[min(100%,240px)] -translate-x-1/2 [clip-path:polygon(2%_0,100%_50%,2%_100%,0_75%,0_25%)]"
          />
        </div>
        <div className="gap-8x flex flex-col text-center">
          <p className="body-md">
            پاسخ سؤال‌هایت درباره تابلویار، امکانات، مدیریت مشتریان، فرصت‌های
            فروش و پروژه‌ها را اینجا پیدا کن.
          </p>
          <p className="body-base text-font-neutral">
            اگر پاسخ سؤالت را پیدا نکردی، می‌توانی با تیم پشتیبانی تابلویار در
            ارتباط باشی.
          </p>
        </div>
        <TextInput
          value={value}
          onChange={setValue}
          placeholder="سؤالت رو اینجا بنویس ..."
          Right={<IconMagnifer className="text-font-neutral" />}
          Left={<Button size="sm" shape="rounded">جستجو</Button>}
          size="sm"
          className="max-w-md "
          groupClassName="rounded-full"
        />
      </div>
    </section>
  );
};

export default FaqHero;
