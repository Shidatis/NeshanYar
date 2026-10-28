import Image from "next/image";
import { IMAGE_HOVER_ZOOM } from "../home/cardSurface";

const STORY = [
  "در کسب‌وکارهای تابلوسازی، هر سفارش از یک ارتباط شروع می‌شود؛ تماسی برای دریافت قیمت، درخواستی برای طراحی، پیشنهادی که باید پیگیری شود یا مشتری‌ای که منتظر پاسخ است.",
  "اما وقتی اطلاعات مشتریان در پیام‌ها، تماس‌ها، دفترچه‌ها و فایل‌های مختلف پراکنده باشد، پیگیری‌ها دشوار می‌شوند، فرصت‌های فروش از دست می‌روند و مدیریت پروژه‌ها به حافظه و تلاش فردی وابسته می‌شود.",
  "تابلویار با هدف پاسخ به همین نیاز شکل گرفته است: ایجاد یک مسیر مشخص برای مدیریت ارتباط با مشتری، از اولین تماس و شکل‌گیری فرصت فروش تا تبدیل آن به پروژه و پیگیری مراحل بعدی.",
  "ما می‌خواهیم تابلوسازها بتوانند با نظم بیشتر، تصویر روشن‌تری از کسب‌وکار خود داشته باشند و زمان و انرژی‌شان را به‌جای مدیریت اطلاعات پراکنده، صرف پیشبرد کارها کنند.",
];

const TabloyarStory = () => {
  return (
    <section className=" py-48x lg:py-96x home-section-x gap-40x flex flex-col  items-center lg:flex-row">
      <div className="gap-48x flex basis-1/2 flex-col">
        <div className="gap-24x flex flex-col">
          <h6 className="heading-b6 text-font-brand">
            داستان شکل‌گیری تابلویار
          </h6>
          <div className="gap-8x flex flex-col">
            <h5 className="heading-b5">
              تابلویار از یک نیاز واقعی شروع شد؛ مدیریت بهتر ارتباط با مشتریان
            </h5>
            <div className="from-primary-500 to-primary-700 h-[6px] w-10 rounded-full bg-linear-to-r" />
          </div>
          <p className="body-base text-font-default">
            ما در تابلویار تلاش می‌کنیم مدیریت ارتباط با مشتری را از یک کار
            پیچیده و زمان‌بر، به بخشی ساده، کاربردی و قابل‌اعتماد از فعالیت
            روزانه شما تبدیل کنیم.
          </p>
        </div>
        <div className="gap-8x flex flex-col">
          {STORY.map((text) => (
            <p key={text} className="body-base text-font-default">
              {text}
            </p>
          ))}
        </div>
      </div>
      <div className="rounded-16r group relative aspect-[532/422] w-full basis-1/2 overflow-hidden md:aspect-[21/9] lg:aspect-[532/422]">
        <Image
          src="/images/public/about/about-story.webp"
          alt="تابلوی تابلویار"
          fill
          // Half of the card's inner width from lg (container max 1800px)
          sizes="(min-width: 1800px) 820px, (min-width: 1024px) 45vw, 100vw"
          className={`object-cover ${IMAGE_HOVER_ZOOM}`}
        />
        {/* 20% black overlay */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-black/20"
        />
      </div>
    </section>
  );
};

export default TabloyarStory;
