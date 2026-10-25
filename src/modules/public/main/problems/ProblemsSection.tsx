import Image from "next/image";
import { IconArrowLeft, IconExpressionlessCircle } from "icons";
import Button from "st/components/Button";
import type { SvgIcon } from "st/icons/icon.types";

const PROBLEM_IMAGES = {
  first: "/images/public/problem/problem-section2.webp",
  second: "/images/public/problem/problem-section1.webp",
} as const;

type ProblemCardData = {
  number: string;
  tag: string;
  title: string;
  description: string;
};

const CARDS: ProblemCardData[] = [
  {
    number: "۰۱",
    tag: "پیگیری",
    title: "مشتری‌ای که فراموش می‌شود",
    description:
      "تماس بعدی، پاسخ مشتری و زمان ارسال پیش‌فاکتور همیشه جلوی چشمت می‌ماند.",
  },
  {
    number: "۰۲",
    tag: "فروش",
    title: "فرصت‌هایی که نیمه‌کاره می‌مانند",
    description:
      "می‌فهمی هر مشتری در چه مرحله‌ای است و قدم بعدی برای تبدیلش به سفارش چیست.",
  },
  {
    number: "۰۳",
    tag: "پروژه",
    title: "سفارش‌هایی با وضعیت نامشخص",
    description:
      "از شروع تا تحویل، جزئیات و پیگیری هر پروژه در یک مسیر مشخص ثبت می‌شود.",
  },
  {
    number: "۰۴",
    tag: "اطلاعات",
    title: "اطلاعاتی که بین پیام‌ها گم می‌شوند",
    description:
      "سوابق تماس، توافق‌ها و تغییرات را یک‌جا نگه دار؛ نه بین چند دفتر و چت.",
  },
];

function ProblemCard({ number, tag, title, description }: ProblemCardData) {
  return (
    <article className="group rounded-16r border-border-subtle from-surface-brandSubtle to-surface-defaultWhite p-24x lg:max-xl:p-16x gap-8x hover:border-border-default relative flex min-h-[250px] flex-col justify-center overflow-hidden border bg-linear-to-b transition-[border-color,box-shadow] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] hover:shadow-lg motion-reduce:transition-none">
      <span
        aria-hidden
        className="from-surface-default to-surface-brandSubtle pointer-events-none absolute inset-0 bg-linear-to-b opacity-0 transition-opacity duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:opacity-100 motion-reduce:transition-none"
      />
      <span className="body-base lg:max-xl:body-xs text-font-accent relative">
        {number} / {tag}
      </span>
      <h3 className="heading-b5 lg:max-xl:heading-b6 text-font-default relative">
        {title}
      </h3>
      <p className="body-base lg:max-xl:body-xs  relative">{description}</p>
    </article>
  );
}

function ProblemImage({ src }: { src: string }) {
  return (
    <div className="rounded-16r bg-surface-default relative min-h-[250px] shrink overflow-hidden">
      <Image
        src={src}
        alt=""
        fill
        quality={90}
        sizes="(min-width: 768px) 600px, (min-width: 652px) 92vw, 600px"
        className="object-cover"
      />
    </div>
  );
}

const ProblemsSection = () => {
  const [card1, card2, card3, card4] = CARDS;

  return (
    <section className="bg-surface-defaultWhite px-16x py-40x md:px-24x lg:px-32x xl:px-96x lg:py-64x flex min-h-[calc(100svh-var(--navbar-height))] w-full flex-col justify-center bg-[linear-gradient(135deg,var(--color-surface-brandMuted),transparent_35%),linear-gradient(315deg,var(--color-surface-brandMuted),transparent_35%)] sm:max-lg:min-h-0">
      <div className="gap-40x lg:gap-24x xl:gap-40x flex flex-col lg:flex-row lg:items-start">
        <div className="gap-24x flex flex-col md:max-lg:flex-row md:max-lg:items-start lg:w-[260px] lg:shrink-0 xl:w-[320px]">
          <div className="gap-16x flex flex-col text-right md:max-lg:flex-1">
            <span className="heading-b6 text-font-brand">آشناست، نه؟</span>
            <div className="gap-8x flex flex-col items-start">
              <h2 className="heading-b5 text-font-default">
                وقتی همه‌چیز توی ذهنت باشه، یک پیگیری کافیه تا فرصت فروش از دست
                برود.
              </h2>
              <span
                aria-hidden
                className="bg-primary-500 h-1 w-14 rounded-full"
              />
            </div>
            <p className="body-base ">
              شماره‌ها در دفتر، قیمت‌ها در پیام‌ها و وضعیت سفارش‌ها در ذهن
              آدم‌هاست. تابلویار این پراکندگی را جمع می‌کند تا به‌جای دنبال‌کردن
              اطلاعات، روی کار اصلی‌تان تمرکز کنی.
            </p>
          </div>

          {/* Still outer wrapper catches hover; the inner box lifts (no edge jitter) */}
          <div className="quote-box w-full md:max-lg:max-w-[340px]">
            <div className="quote-lift rounded-12r from-primary-500 to-primary-900 px-16x py-32x gap-16x flex h-[250px] w-full flex-col justify-center bg-linear-to-br shadow-xl">
              <IconExpressionlessCircle className="quote-wink text-white" />
              <p className="heading-b5 text-white">
                <span className="quote-part">«قرار نیست بیشتر کار کنی؛</span>{" "}
                <span className="quote-part [--quote-delay:120ms]">
                  قرار است کارها از دست در نروند.»
                </span>
              </p>
              <Button
                shape="rounded"
                size="md"
                className="self-end"
                iconLeft={<IconArrowLeft width={20} height={20} />}
              >
                همه راه‌کارهای تابلویار
              </Button>
            </div>
          </div>
        </div>

        {/* DOM order = mobile order; fills the 3-col grid right-to-left as in the design */}
        <div className="gap-16x lg:gap-12x xl:gap-16x grid flex-1 grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,160px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,210px)_minmax(0,1fr)]">
          <ProblemCard {...card1} />
          <ProblemImage src={PROBLEM_IMAGES.first} />
          <ProblemCard {...card2} />
          <ProblemCard {...card3} />
          <ProblemImage src={PROBLEM_IMAGES.second} />
          <ProblemCard {...card4} />
        </div>
      </div>
    </section>
  );
};

export default ProblemsSection;
