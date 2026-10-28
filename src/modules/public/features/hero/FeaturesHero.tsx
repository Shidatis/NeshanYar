"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import Button from "st/components/Button";

const FeaturesHero = () => {
  const { push } = useRouter();

  return (
    <section
      data-snap="first"
      className="home-screen from-surface-defaultWhite via-primary-100 to-surface-defaultWhite relative flex flex-col justify-center overflow-hidden bg-linear-to-b via-50% max-lg:min-h-0">
      <div className="home-section-x py-40x flex w-full flex-1 items-center justify-center max-lg:flex-none">
        <div className="relative mx-auto w-full max-w-[1100px]">
          {/* Desktop: image pinned to the left */}
          <div className="hero-slide-up [--hero-delay:120ms] group/img rounded-16r relative mr-auto hidden h-[240px] w-[72%] overflow-hidden lg:block xl:h-[280px]">
            <Image
              src="/images/public/features/hero.webp"
              alt=""
              fill
              priority
              sizes="(min-width: 1280px) 800px, 70vw"
              className="hero-zoom-settle object-cover transition-transform duration-700 [--hero-delay:120ms] ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none group-hover/img:scale-[1.03]"
            />
            <span aria-hidden className="absolute inset-0 bg-black/20" />
          </div>

          {/* Phone + tablet image: shorter on tablet, taller on phone */}
          <div className="hero-slide-up [--hero-delay:120ms] rounded-16r relative aspect-[16/11] w-full overflow-hidden md:aspect-[2/1] lg:hidden">
            <Image
              src="/images/public/features/hero.webp"
              alt=""
              fill
              priority
              sizes="100vw"
              className="hero-zoom-settle object-cover [--hero-delay:120ms]"
            />
            <span
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-[40%] bg-black/20"
            />
          </div>

          <div className="hero-slide-in [--hero-duration:800ms] rounded-16r border-border-subtle from-surface-defaultWhite via-surface-brandSubtle to-surface-defaultWhite gap-24x px-24x py-32x relative z-10 mx-auto -mt-48 flex w-[min(100%,365px)] transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:[transform:translateY(-4px)] motion-reduce:hover:[transform:none] flex-col border bg-linear-to-b shadow-[0_16px_48px_rgba(178,178,178,0.5)] lg:absolute lg:top-1/2 lg:right-0 lg:mx-0 lg:mt-0 lg:w-[365px] lg:-translate-y-1/2">
            <div className="gap-24x flex flex-col">
              <span className="heading-b6 text-font-brand">
                امکانات تابلویار
              </span>

              <div className="gap-8x relative flex flex-col">
                <h1 className="heading-b4 font-kahroba! text-font-default flex flex-col font-bold!">
                  <span>همه ابزارهای مدیریت مشتری و فروش</span>
                  <span className="text-font-brand">در یک مسیر!</span>
                </h1>
                <span
                  aria-hidden
                  className="bg-accent-500 h-[6px] w-full [clip-path:polygon(2%_0,100%_50%,2%_100%,0_75%,0_25%)] lg:w-3/4"
                />
              </div>

              <p className="body-md text-font-default">
                از ثبت اولین مشتری تا پیگیری فرصت‌های فروش و مدیریت پروژه‌های
                تابلوسازی، تابلویار کمک می‌کند اطلاعات و کارهای روزمره کسب‌وکارت
                را منظم‌تر مدیریت کنی.
              </p>
            </div>

            <Button
              shape="rounded"
              className="self-start"
              onPress={() => push("/sign-up")}
            >
              شروع استفاده از تابلویار
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesHero;
