import { IconCallChatRounded, IconChart, IconEye, IconLinkCircle } from "icons";
import { cn } from "tailwind-variants";
import AdvantageCard from "./AdvantageCard";

const items = [
  {
    title: "ارتباط بهتر بین مراحل کار",
    description: "اطلاعات مشتری را به فرصت فروش و پروژه مرتبط نگه دار.",
    icon: <IconLinkCircle width={32} height={32} />,
  },
  {
    title: "تصمیم‌گیری آگاهانه‌تر",
    description:
      "با بررسی گزارش‌ها، نقاط نیازمند توجه را شناسایی کن و برای بهبود کار تصمیم بگیر.",
    icon: <IconChart width={32} height={32} />,
  },
  {
    title: "پیگیری منظم‌تر مشتریان",
    description:
      "اقدام بعدی و زمان پیگیری را مشخص کن و مشتریان را بدون برنامه رها نکن.",
    icon: <IconCallChatRounded width={32} height={32} />,
  },
  {
    title: "دید بهتر نسبت به فروش",
    description:
      "فرصت‌های در جریان، منتظر پاسخ و ازدست‌رفته را از هم تفکیک کن.",
    icon: <IconEye width={32} height={32} />,
  },
];

const PlatformAdvantage = () => {
  return (
    <section
      className={cn(
        "bg-[linear-gradient(111.86deg,color-mix(in_srgb,var(--color-surface-defaultWhite)_30%,transparent)_83.78%,color-mix(in_srgb,var(--color-surface-brandMuted)_30%,transparent)_100%),linear-gradient(114.47deg,var(--color-surface-brandMuted)_0%,var(--color-surface-defaultWhite)_19.72%)]",
        "py-40x lg:py-64x",
      )}
    >
      <div className="home-section-x gap-40x flex flex-col justify-between md:flex-row md:items-center">
        <div className="gap-40x flex flex-col xl:ps-[100px]">
          <h6 className="heading-b6 text-font-brand">
            مزایای استفاده از تابلویار
          </h6>
          <div className="gap-24x flex flex-col">
            <div className="gap-8x flex flex-col">
              <h5 className="heading-b5">
                به‌جای مدیریت پراکنده، با دید روشن‌تری کار کن
              </h5>
              <div className="from-primary-500 to-primary-700 h-[6px] w-10 rounded-full bg-linear-to-r" />
            </div>
            <p className="body-base max-w-sm">
              تابلویار فرایندهای روزمره فروش و مدیریت مشتری را منظم‌تر می‌کند تا
              بدانـی چه چیزی در جریان است و چه کاری باید انجام شود.
            </p>
          </div>
        </div>
        <div className="gap-16x grid grid-cols-2">
          {items.map((item, index) => (
            <AdvantageCard
              key={index}
              title={item.title}
              description={item.description}
              icon={item.icon}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default PlatformAdvantage;
