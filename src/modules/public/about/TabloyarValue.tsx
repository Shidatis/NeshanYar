import {
  IconCalendarAdd,
  IconCase,
  IconLightbulb,
  IconRouting,
  IconTarget,
  IconUsersGroupRounded,
} from "icons";
import InfoCard from "@/components/InfoCard";
import SectionTitle from "@/components/SectionTitle";

const VALUES = [
  {
    icon: <IconUsersGroupRounded width={32} height={32} />,
    title: "شناخت بهتر مشتریان",
    description:
      "اطلاعات، سوابق تعاملات و جزئیات ارتباط با هر مشتری را یکجا نگه دارید و با شناخت دقیق‌تری ادامه دهید.",
  },
  {
    icon: <IconCalendarAdd width={32} height={32} />,
    title: "پیگیری به‌موقع",
    description:
      "بعد از ثبت نتیجه پیگیری، زمان پیگیری بعدی را مشخص کنید تا فرصت‌ها به دلیل فراموشی یا بی‌نظمی رها نشوند.",
  },
  {
    icon: <IconRouting width={32} height={32} color="" />,
    title: "شفافیت در مسیر فروش",
    description:
      "ببینید هر فرصت در چه مرحله‌ای است، کدام پیشنهاد هنوز نتیجه نگرفته و کدام مورد به پیگیری نیاز دارد.",
  },
  {
    icon: <IconCase width={32} height={32} color="" />,
    title: "مدیریت پروژه‌ها",
    description:
      "وضعیت سفارش‌ها و مراحل پیشرفت پروژه‌ها را دنبال کنید و هماهنگی کارهای جاری را آسان‌تر پیش ببرید.",
  },
  {
    icon: <IconLightbulb width={32} height={32} />,
    title: "تصمیم‌گیری آگاهانه‌تر",
    description:
      "وضعیت فرصت‌ها، پیگیری‌ها و پروژه‌ها را بهتر ببینید و نقاط نیازمند توجه را زودتر تشخیص دهید.",
  },
  {
    icon: <IconTarget width={32} height={32} />,
    title: "تمرکز بر کارهای مهم",
    description:
      "با ساختارمند شدن اطلاعات و فرایندها، زمان بیشتری برای رسیدگی به مشتریان و پیشبرد سفارش‌ها داشته باشید.",
  },
];

const TabloyarValue = () => {
  return (
    <section className="bg-surface-defaultWhite py-48x lg:py-94x bg-[linear-gradient(135deg,var(--color-surface-brandMuted),transparent_35%),linear-gradient(315deg,var(--color-surface-brandMuted),transparent_35%)]">
      <div className="home-section-x gap-40x flex flex-col">
        <div className="gap-24x flex flex-col">
          <p className="heading-b6 text-font-brand">ارزش کاربردی تابلویار</p>
          <SectionTitle>از اطلاعات پراکنده تا پیگیری‌های روشن</SectionTitle>
          <p className="body-base">
            مدیریت بهتر فقط به معنای ثبت اطلاعات بیشتر نیست؛ مهم این است که
            بدانید هر مشتری کجای مسیر قرار دارد و قدم بعدی چیست.
          </p>
        </div>
        <div className="gap-16x grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {VALUES.map((value) => (
            <InfoCard key={value.title} {...value} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default TabloyarValue;
