import { IconCallChatRounded, IconChatLine, IconLetter } from "icons";
import Image from "next/image";
import Button from "st/components/Button";
import { IMAGE_HOVER_ZOOM } from "../home/cardSurface";
import InfoCard from "@/components/InfoCard";
import SectionTitle from "@/components/SectionTitle";
import Link from "next/link";
import { AllTab } from "st/constants/tabular";

const toTelHref = (value: string) =>
  `tel:${value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[\s-]/g, "")}`;

const InfoRow = ({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href?: string;
}) => (
  <div className="gap-8x flex items-center justify-between">
    <span className="body-base text-font-neutral">{label}</span>
    {href ? (
      <a
        href={href}
        dir="ltr"
        className="body-base text-font-default hover:text-font-brand focus-visible:text-font-brand transition-colors"
      >
        {value}
      </a>
    ) : (
      <span dir="ltr" className="body-base text-font-default">
        {value}
      </span>
    )}
  </div>
);

const ContactWay = () => {
  return (
    <section className="py-40x lg:py-96x gap-40x home-section-x flex flex-col lg:flex-row">
      <div className="gap-40x flex basis-1/2 flex-col justify-between">
        <div className="gap-48x flex flex-col">
          <p className="heading-b6 text-font-brand">راه‌های ارتباط با ما</p>
          <SectionTitle>
            از هر راهی که راحت‌تری، با ما در ارتباط با
          </SectionTitle>
          <p className="body-base">
            برای پرسیدن سؤال، گزارش مشکل یا مطرح کردن پیشنهادت، می‌توانی از
            راه‌های ارتباطی تابلویار استفاده کنی.
          </p>
        </div>
        <div className="rounded-16r group relative aspect-[18/9] w-full overflow-hidden">
          <Image
            src="/images/public/contact/contact-image.webp"
            alt=""
            fill
            sizes="(min-width: 1800px) 860px, (min-width: 1024px) 50vw, 100vw"
            className={`object-cover ${IMAGE_HOVER_ZOOM}`}
          />
          {/* 20% black overlay */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-black/20"
          />
        </div>
      </div>
      <div className="gap-16x flex basis-1/2 flex-col">
        <div className="gap-16x grid grid-cols-1 sm:grid-cols-2">
          <InfoCard
            align="start"
            icon={<IconCallChatRounded width={32} height={32} />}
            title="تماس تلفنی"
            description="برای دریافت راهنمایی یا پیگیری موضوعات ضروری، با تیم تابلویار تماس بگیر."
          >
            <div className="gap-8x flex flex-col">
              <InfoRow
                label="شماره تماس"
                value="0900 7777 342"
                href={toTelHref("09007777342")}
              />
              <InfoRow
                label="شماره ثابت"
                value="0900 7777 342"
                href={toTelHref("09007777342")}
              />
            </div>
          </InfoCard>
          <InfoCard
            align="start"
            icon={<IconLetter width={32} height={32} />}
            title="ایمیل"
            description="برای ارسال درخواست‌های تفصیلی، پیشنهادها یا توضیح مشکلات، می‌توانی از طریق ایمیل با ما در ارتباط باشی."
          >
            <InfoRow
              label="ایمیل"
              value="info@tabloyar.com"
              href="mailto:info@tabloyar.com"
            />
          </InfoCard>
        </div>
        <InfoCard
          align="start"
          icon={<IconChatLine color="" width={32} height={32} />}
          title="ثبت تیکت پشتیبانی"
          description="اگر از کاربران تابلویار هستی، درخواست یا مشکل خودت را ثبت کن تا امکان پیگیری آن در حساب کاربری‌ات فراهم باشد."
        >
          <Link href={AllTab.tickets.link}>
            <Button>ثبت تیکت پشتیبانی</Button>
          </Link>
        </InfoCard>
      </div>
    </section>
  );
};

export default ContactWay;
