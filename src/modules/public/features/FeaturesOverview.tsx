import {
  IconArrowLeft,
  IconBill,
  IconCase,
  IconChart,
  IconClockCircle,
  IconExpressionlessCircle,
  IconTarget,
  IconUsersGroupTwoRounded,
} from "icons";
import Image from "next/image";
import Button from "st/components/Button";
import { IMAGE_HOVER_ZOOM } from "../home/cardSurface";
import FeatureCard from "./FeatureCard";

/** Full-width on mobile/tablet; one tile in its row's 4-column grid from lg */
const WIDE = "col-span-2 lg:col-span-1";

function FeatureImage({ src }: { src: string }) {
  return (
    <div className="rounded-16r bg-surface-default group relative min-h-[250px] overflow-hidden">
      <Image
        src={src}
        alt=""
        fill
        // 5/23 of the 3/4-wide row from lg (container max 1800px); 5/11 of the padded width below lg
        sizes="(min-width: 1800px) 280px, (min-width: 1024px) 17vw, 46vw"
        className={`object-cover ${IMAGE_HOVER_ZOOM}`}
      />
    </div>
  );
}

const FeaturesOverview = () => {
  return (
    <section
      data-snap
      className=" home-screen home-section-x py-48x lg:py-64x gap-40x flex flex-col lg:flex-row lg:items-center "
    >
      <div className="gap-8x flex basis-1/4 flex-col justify-between">
        <div className="gap-24x flex flex-col ">
          <h6 className="heading-b6 text-font-brand">معرفی کلی امکانات</h6>
          <div className="gap-8x flex flex-col">
            <h5 className="heading-b5">
              برای هر مرحله از ارتباط با مشتری، یک راه مشخص داشته باش
            </h5>
            <div className="from-primary-500 to-primary-700 h-[6px] w-10 rounded-full bg-linear-to-r" />
          </div>
          <p className="body-base">
            به‌جای مدیریت جداگانه مشتریان، پیگیری‌ها و سفارش‌ها، فرایند کاری
            خودت را در تابلویار به هم متصل کن.
          </p>
        </div>
        <div className="quote-box w-full md:max-lg:max-w-[340px]">
          <div className="quote-lift rounded-12r from-primary-500 to-primary-900 px-16x py-32x gap-16x flex h-[250px] w-full flex-col justify-center bg-linear-to-br shadow-xl">
            <IconExpressionlessCircle className="quote-wink text-white" />
            <p className="heading-b5 text-white">
              <span className="quote-part">«قرار نیست بیشتر کار کنی؛</span>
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
      {/* Each row is its own grid so image tiles can be narrower (5fr) than cards (6fr) */}
      <div className="gap-16x flex basis-3/4 flex-col">
        <div className="gap-16x grid grid-cols-[6fr_5fr] lg:grid-cols-[6fr_6fr_5fr_6fr]">
          <FeatureCard
            className={WIDE}
            icon={<IconUsersGroupTwoRounded width={32} height={32} />}
            title="مدیریت مشتریان"
            description="اطلاعات تماس، سوابق ارتباطات و فرصت‌های مرتبط با هر مشتری را در یک پرونده نگه دار."
          />
          <FeatureCard
            icon={<IconTarget width={32} height={32} />}
            title="مدیریت فرصت‌های فروش"
            description="وضعیت مذاکره، احتمال پیشرفت فرصت و اقدام بعدی برای هر مشتری بالقوه را مشخص کن."
          />
          <FeatureImage src="/images/public/features/feature-1.webp" />
          <FeatureCard
            className={WIDE}
            icon={<IconClockCircle width={32} height={32} />}
            title="پیگیری‌ها و کارهای امروز"
            description="تماس‌ها، یادآوری‌ها و اقدامات موردنیاز را ببین و بدان امروز چه کارهایی در اولویت‌اند."
          />
        </div>
        <div className="gap-16x grid grid-cols-[5fr_6fr] lg:grid-cols-[6fr_5fr_6fr_6fr]">
          <FeatureCard
            className={WIDE}
            icon={<IconCase width={32} height={32} />}
            title="مدیریت پروژه‌ها"
            description="وضعیت سفارش‌های نهایی‌شده، اقدامات انجام‌شده و کارهای باقی‌مانده را دنبال کن."
          />
          <FeatureImage src="/images/public/features/feature-2.webp" />
          <FeatureCard
            icon={<IconBill width={32} height={32} />}
            title="مدیریت پیش‌فاکتورها"
            description="پیش‌فاکتورهای مرتبط با مشتری و فرصت فروش را ثبت و وضعیت آن‌ها را پیگیری کن."
          />
          <FeatureCard
            className={WIDE}
            icon={<IconChart width={32} height={32} />}
            title="گزارش‌ها و عملکرد فروش"
            description="روند فروش، فرصت‌های ازدست‌رفته و وضعیت پروژه‌ها را بررسی کن تا نقاط نیازمند توجه را بشناسی."
          />
        </div>
      </div>
    </section>
  );
};

export default FeaturesOverview;
