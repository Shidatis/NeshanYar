import InfoCard from "@/components/InfoCard";
import Link from "next/link";
import {
  IconEye,
  IconPrivacyHero,
  IconShieldCheck,
  IconUiSetting,
} from "icons";
import { AllTab } from "st/constants/tabular";

const pillars = [
  {
    title: "حفاظت از اطلاعات",
    description: "کاهش ریسک دسترسی غیرمجاز به داده‌ها",
    icon: IconShieldCheck,
  },
  {
    title: "شفافیت در پردازش",
    description: "آگاهی از هدف استفاده از اطلاعات",
    icon: IconEye,
  },
  {
    title: "کنترل اطلاعات",
    description: "امکان طرح درخواست درباره داده‌های شخصی",
    icon: IconUiSetting,
  },
] as const;

const PrivacyPage = () => {
  return (
    <main className="w-full">
      <section className="home-section-x py-32x lg:py-48x gap-40x lg:gap-64x flex flex-col">
        <nav aria-label="مسیر صفحه">
          <ol className="body-base text-font-brand gap-8x flex flex-wrap items-center">
            <li>
              <Link
                href={AllTab.home.link}
                className="hover:text-primary-600 transition-colors"
              >
                {AllTab.home.label}
              </Link>
            </li>
            <li aria-hidden>&gt;</li>
            <li aria-current="page">{AllTab.privacy.label}</li>
          </ol>
        </nav>

        <div className="gap-40x flex flex-col-reverse items-center lg:flex-row lg:items-center lg:justify-between">
          <div className="gap-24x flex w-full max-w-[36rem] flex-col items-start text-right">
            <span className="body-base border-border-brand text-font-brand px-16x py-8x rounded-full border">
              اعتماد و امنیت
            </span>

            <div className="gap-12x flex flex-col">
              <h1 className="heading-b3 font-kahroba! text-font-default font-bold!">
                حریم خصوصی شما برای ما مهم است.
              </h1>
              <p className="body-md text-font-default">
                اطلاعات کسب‌وکار شما ارزشمند است. در این صفحه توضیح می‌دهیم چه
                اطلاعاتی ممکن است نیاز داشته باشیم و چگونه می‌توانید درخواست‌های
                مرتبط با داده‌های خود را مطرح کنید.
              </p>
            </div>

            <p className="body-base text-font-neutral">
              سیاست حریم خصوصی تابلویار • نسخه 1.0
            </p>
          </div>

          <IconPrivacyHero
            aria-hidden
            width={320}
            height={293}
            className="h-auto w-full max-w-[280px] shrink-0 sm:max-w-[320px]"
            color=""
          />
        </div>

        <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {pillars.map(({ title, description, icon: Icon }) => (
            <InfoCard
              key={title}
              align="start"
              className="min-h-0!"
              icon={
                <span className="bg-primary-500 text-font-inverse size-12 inline-flex items-center justify-center rounded-full">
                  <Icon width={24} height={24} color="" />
                </span>
              }
              title={title}
              description={description}
            />
          ))}
        </div>
      </section>
    </main>
  );
};

export default PrivacyPage;
