import { IconGolf, IconTarget } from "icons";
import Image from "next/image";
import { IMAGE_HOVER_ZOOM } from "../home/cardSurface";
import PrincipleCard from "./PrincipleCard";

/** Full-width from sm to lg (everything is one column below sm); one tile in its row's 3-column grid from lg */
const WIDE = "sm:col-span-2 lg:col-span-1";

function PrincipleImage({
  src,
  className = "",
}: {
  src: string;
  className?: string;
}) {
  return (
    <div
      className={`rounded-16r bg-surface-default group relative min-h-[250px] overflow-hidden ${className}`}
    >
      <Image
        src={src}
        alt=""
        fill
        // 5/17 of the row from lg (container max 1800px); 5/11 of the padded width below lg
        sizes="(min-width: 1800px) 520px, (min-width: 1024px) 28vw, 46vw"
        className={`object-cover ${IMAGE_HOVER_ZOOM}`}
      />
    </div>
  );
}

const TabloyarPrinciples = () => {
  return (
    <section className="bg-surface-default py-48x lg:py-96x ">
      <div className="gap-40x home-section-x flex flex-col">
        <div className="gap-24x flex flex-col">
          <h6 className="heading-b6 text-font-brand">ارزش‌های تابلویار</h6>
          <div className="gap-8x flex flex-col">
            <h5 className="heading-b5">
              اصولی که تابلویار بر پایه آن‌ها ساخته می‌شود
            </h5>
            <div className="from-primary-500 to-primary-700 h-[6px] w-10 rounded-full bg-linear-to-r" />
          </div>
          <p className="body-base">
            ما می‌خواهیم تابلویار در عمل مفید باشد؛ نه اینکه به یک ابزار پیچیده
            دیگر در میان کارهای روزمره تبدیل شود.
          </p>
        </div>
        {/* Each row is its own grid so the image tile can be narrower (5fr) than the cards (6fr) */}
        <div className="gap-16x flex flex-col">
          <div className="gap-16x grid grid-cols-1 sm:grid-cols-[5fr_6fr] lg:grid-cols-[5fr_6fr_6fr]">
            <PrincipleImage
              src="/images/public/about/about-value-1.webp"
              className="order-last sm:order-none"
            />
            <PrincipleCard
              icon={<IconGolf width={32} height={32} />}
              title="تمرکز بر نیاز واقعی تابلوسازها"
              description="تابلویار با تمرکز بر فرایندهای فروش و مدیریت مشتری در صنعت تابلوسازی طراحی می‌شود؛ با توجه به نیازها و چالش‌هایی که در فعالیت روزمره این کسب‌وکارها وجود دارد."
            />
            <PrincipleCard
              className={WIDE}
              icon={<IconGolf width={32} height={32} />}
              title="سادگی در استفاده"
              description="ابزار مدیریت کسب‌وکار باید کارها را ساده‌تر کند، نه اینکه خودش به یک کار اضافه تبدیل شود. به همین دلیل، وضوح و سهولت استفاده از اولویت‌های ماست."
            />
          </div>
          <div className="gap-16x grid grid-cols-1 sm:grid-cols-[6fr_5fr] lg:grid-cols-[6fr_6fr_5fr]">
            <PrincipleCard
              className={WIDE}
              icon={<IconGolf width={32} height={32} />}
              title="شفافیت در فرایندها"
              description="اطلاعات زمانی ارزشمند هستند که به درک بهتر وضعیت و انتخاب اقدام بعدی کمک کنند. ما تلاش می‌کنیم مسیر کارها روشن و قابل‌پیگیری باشد."
            />
            <PrincipleCard
              icon={<IconTarget width={32} height={32} />}
              title="رشد تدریجی و پایدار"
              description="هدف ما فقط سامان‌دهی کارهای امروز نیست؛ بلکه فراهم کردن بستری برای مدیریت بهتر، یادگیری از روندها و آماده شدن برای فرصت‌های فرداست."
            />
            <PrincipleImage src="/images/public/about/about-value-2.webp" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default TabloyarPrinciples;
