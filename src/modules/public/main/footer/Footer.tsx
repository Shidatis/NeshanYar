import React from "react";
import CopyRight from "./CopyRight";
import Link from "next/link";
import { AllTab } from "st/constants/tabular";

const enamadCode = "kuYZdi9nMKXg5JkqNFPK7vnLgCExQvfW";
const enamadQuery = `id=8648289&Code=${enamadCode}`;

/** Footer link to a public page defined in AllTab (label + link). */
const TabLink = ({ tab }: { tab: { label: string; link: string } }) => (
  <Link href={tab.link}>{tab.label}</Link>
);

const Footer = () => {
  return (
    <footer>
      <div className="bg-surface-defaultWhite border-border-default border-t">
        <div className="home-section-x gap-16x py-32x flex flex-col items-center md:flex-row">
          <div className="gap-8x flex basis-1/2 flex-col">
            <Link href={AllTab.home.link} className="heading-b5 w-fit">
              تابلویار
            </Link>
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
              <p className="heading-6">پلتفرم</p>
              <div className="gap-8x text-font-neutral body-base flex flex-col">
                <TabLink tab={AllTab.features} />
                <TabLink tab={AllTab.buySubscription} />
              </div>
            </div>
            <div className="gap-16x flex flex-col">
              <p className="heading-6">منابع و راهنما</p>
              <div className="gap-8x text-font-neutral body-base flex flex-col">
                {/* <Link href="/">دموی محصول</Link> */}
                <TabLink tab={AllTab.blog} />
                <TabLink tab={AllTab.faq} />
              </div>
            </div>
            <div className="gap-16x flex flex-col">
              <p className="heading-6">ارتباط با ما</p>
              <div className="gap-8x text-font-neutral body-base flex flex-col">
                <TabLink tab={AllTab.about} />
                <TabLink tab={AllTab.contact} />
                <TabLink tab={AllTab.privacy} />
              </div>
            </div>
            <a
              href={`https://trustseal.enamad.ir/?${enamadQuery}`}
              referrerPolicy="origin"
              target="_blank"
              rel="noopener"
              className="self-start"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- The trust seal requires a direct browser request with an origin referrer. */}
              <img
                src={`https://trustseal.enamad.ir/logo.aspx?${enamadQuery}`}
                referrerPolicy="origin"
                alt="نماد اعتماد الکترونیکی"
                className="cursor-pointer"
                {...{ code: enamadCode }}
              />
            </a>
          </div>
        </div>
        <div className="home-section-x border-border-subtle gap-16x py-16x sm:gap-x-32x sm:gap-y-8x flex flex-col border-t sm:flex-row sm:flex-wrap sm:items-center">
          <p className="body-base text-font-neutral">
            <span className="text-font-default">آدرس شرکت: </span>
            مازندران، قائمشهر، میدان جانبازان
          </p>
          <p className="body-base text-font-neutral">
            <span className="text-font-default">شماره تماس: </span>
            <a
              href="tel:09007777342"
              dir="ltr"
              className="hover:text-font-brand focus-visible:text-font-brand transition-colors"
            >
              0900 7777 342
            </a>
          </p>
        </div>
      </div>
      <CopyRight />
    </footer>
  );
};

export default Footer;
