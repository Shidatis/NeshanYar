import Image from "next/image";
import React from "react";
import Button from "st/components/Button";

const ContactHero = () => {
  return (
    <section
      data-snap="first"
      className="home-screen from-surface-defaultWhite via-primary-100 to-surface-defaultWhite relative flex flex-col justify-center overflow-hidden bg-linear-to-b via-50% max-lg:min-h-0"
    >
      <div className="home-section-x py-40x flex w-full flex-1 items-center justify-center max-lg:flex-none">
        <div className="relative mx-auto w-full max-w-[1100px]">
          {/* Desktop: image pinned to the left */}
          <div className="hero-sweep-in group/img rounded-16r relative mr-auto hidden h-[240px] w-[72%] overflow-hidden [--hero-delay:120ms] lg:block xl:h-[280px]">
            <Image
              src="/images/public/contact/contact-hero.webp"
              alt=""
              fill
              priority
              sizes="(min-width: 1280px) 800px, 70vw"
              className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover/img:scale-[1.03] motion-reduce:transition-none"
            />
            <span aria-hidden className="absolute inset-0 bg-black/20" />
          </div>

          {/* Phone + tablet image: shorter on tablet, taller on phone */}
          <div className="hero-sweep-in rounded-16r relative aspect-[16/11] w-full overflow-hidden [--hero-delay:120ms] md:aspect-[2/1] lg:hidden">
            <Image
              src="/images/public/contact/contact-hero.webp"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
            <span
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-[40%] bg-black/20"
            />
          </div>

          <div className="hero-pop-settle rounded-16r border-border-subtle from-surface-defaultWhite via-surface-brandSubtle to-surface-defaultWhite gap-24x px-24x py-32x relative z-10 mx-auto -mt-48 flex w-[min(100%,365px)] flex-col border bg-linear-to-b shadow-[0_16px_48px_rgba(178,178,178,0.5)] transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] [--hero-duration:800ms] hover:[transform:translateY(-4px)] motion-reduce:transition-none motion-reduce:hover:[transform:none] lg:absolute lg:top-1/2 lg:right-0 lg:mx-0 lg:mt-0 lg:w-[365px] lg:-translate-y-1/2">
            <div className="gap-24x flex flex-col">
              <span className="heading-b6 text-font-brand">تماس با ما </span>

              <div className="gap-8x relative flex flex-col">
                <h1 className="heading-b4 font-kahroba! text-font-default gap-4x flex  font-bold!">
                  <span>ما اینجاییم تا </span>
                  <span className="text-font-brand">کمکت کنیم</span>
                </h1>
                <span
                  aria-hidden
                  className="bg-accent-500 h-[6px]  w-[65%] [clip-path:polygon(2%_0,100%_50%,2%_100%,0_75%,0_25%)]"
                />
              </div>

              <p className="body-md text-font-default">
                اگر درباره استفاده از تابلویار سؤالی داری، با مشکلی روبه‌رو
                شده‌ای یا پیشنهادی برای بهتر شدن محصول داری، از طریق راه‌های
                ارتباطی زیر با ما در تماس باش. همراهت هستیم تا بتوانی با خیال
                راحت‌تر کسب‌وکارت را مدیریت کنی.
              </p>
            </div>

            <div className="gap-8x flex flex-col sm:flex-row">
              <Button shape="rounded">ارسال پیام به تابلویار </Button>
              <Button shape="rounded" variant="outlined">
                پرسش‌های متداول
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactHero;
