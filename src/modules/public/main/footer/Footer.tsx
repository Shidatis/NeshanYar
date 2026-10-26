import React from "react";
import CopyRight from "./CopyRight";
import Link from "next/link";

const Footer = () => {
  return (
    <footer>
      <div className="bg-surface-defaultWhite border-border-default border-t">
        <div className="home-section-x gap-16x py-32x flex flex-col items-center md:flex-row">
          <div className="gap-8x flex basis-1/2 flex-col">
            <h5 className="heading-b5">تابلویار</h5>
            <p className="body-base text-font-neutral">
              تابلویار یک پلتفرم نوآورانه برای مدیریت کسب و کار تابلوسازان است.
              این ابزار به شما کمک می‌کند تا فرآیندهای کاری خود را بهینه کنید،
              پروژه‌ها را به راحتی مدیریت کنید و ارتباطات با مشتریان را بهبود
              ببخشید. با تابلویار، می‌توانید به سادگی سفارشات را پیگیری کنید و
              از تحلیل‌های دقیق برای تصمیم‌گیری‌های بهتر استفاده کنید.
            </p>
          </div>
          <div className="gap-16x flex w-full basis-1/2 flex-wrap justify-between">
            <div className="gap-16x flex flex-col">
              <h6 className="heading-6">پلتفرم</h6>
              <div className="gap-8x text-font-neutral body-base flex flex-col">
                <Link href="/">امکانات تابلویار</Link>
                <Link href="/">راه‌کارهای ما</Link>
                <Link href="/">خرید اشتراک</Link>
              </div>
            </div>
            <div className="gap-16x flex flex-col">
              <h6 className="heading-6">منابع و راهنما</h6>
              <div className="gap-8x text-font-neutral body-base flex flex-col">
                <Link href="/">دموی محصول</Link>
                <Link href="/">وبلاگ</Link>
                <Link href="/">سوالات متداول</Link>
              </div>
            </div>
            <div className="gap-16x flex flex-col">
              <h6 className="heading-6">ارتباط با ما</h6>
              <div className="gap-8x text-font-neutral body-base flex flex-col">
                <Link href="/">درباره ما</Link>
                <Link href="/">تماس با ما</Link>
                <Link href="/">حریم خصوصی</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
      <CopyRight />
    </footer>
  );
};

export default Footer;
