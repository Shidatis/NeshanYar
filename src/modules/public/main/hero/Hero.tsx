"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { IconArrowLeft, IconBell, IconUser } from "icons";
import Button from "st/components/Button";

const AVATARS = [
  "/images/public/hero/avatar-1.png",
  "/images/public/hero/avatar-2.png",
] as const;

function FloatingCard({
  title,
  primary,
  secondary,
  icon,
  className,
}: {
  title: string;
  primary: string;
  secondary: string;
  icon: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="hero-lift bg-surface-defaultWhite gap-12x p-16x flex items-center rounded-2xl border border-white shadow-md">
      <div className="bg-surface-brandMuted p-8x rounded-8r shrink-0">
        {icon}
      </div>
      <div className="gap-2x flex min-w-0 flex-col text-right">
        <p className="heading-b6 text-font-brand whitespace-nowrap">{title}</p>
        <div className="body-xs gap-16x flex items-center whitespace-nowrap">
          <span className="text-font-default">{primary}</span>
          <span className="text-font-neutral">{secondary}</span>
        </div>
      </div>
      </div>
    </div>
  );
}

// function HeroVisual() {
//   return (
//     <div className="relative w-full">
//       <div className="relative mx-auto aspect-[640/712] w-full max-w-[min(100%,640px)]">
//         <div className="pointer-events-none absolute inset-0" aria-hidden>
//           {/* outer soft ring — primary-50 */}
//           <div className="border-primary-50 absolute top-[-6%] left-[-8%] aspect-square w-[72%] rounded-full border-[clamp(28px,10%,56px)]" />
//           {/* mid ring — primary-100 fill + primary-500 stroke */}
//           <div className="border-primary-100 absolute top-[2%] left-0 aspect-square w-[58%] rounded-full border-[clamp(24px,10%,48px)] shadow-[0_0_0_2px_var(--color-primary-500)]" />
//           {/* inner soft ring — primary-50 */}
//           <div className="border-primary-50 absolute top-[36%] left-[38%] aspect-square w-[48%] rounded-full border-[clamp(20px,10%,40px)]" />
//         </div>

//         {/*
//           Use original 4K asset with unoptimized — Next Image optimizer
//           was serving a soft downscale; CSS crops top into 16:9.
//         */}
//         <div className="absolute top-[26%] left-[12%] z-[1] w-[76%]">
//           <div className="border-border-brandSubtle rounded-16r relative aspect-[16/9] w-full [transform:rotate(-15deg)] overflow-hidden border shadow-xl will-change-transform [backface-visibility:hidden]">
//             {/* eslint-disable-next-line @next/next/no-img-element -- hero needs full-res original, no optimizer */}
//             <img
//               src="/images/public/hero/dashboard.png"
//               alt="نمای داشبورد تابلویار"
//               width={3894}
//               height={4096}
//               decoding="async"
//               fetchPriority="high"
//               className="pointer-events-none absolute inset-0 size-full max-w-none object-cover object-top"
//             />
//           </div>
//         </div>

//         <FloatingCard
//           className="absolute top-[20%] right-[10%] z-10 w-[min(100%,200px)] rotate-15"
//           title="پیام جدید"
//           primary="مشتری جدید ثبت شد"
//           secondary="۱۰:۳۲"
//           icon={<IconBell width={24} height={24} className="text-font-brand" />}
//         />

//         <FloatingCard
//           className="absolute bottom-[18%] left-[8%] z-10 w-[min(100%,190px)] rotate-15"
//           title="مشتری جدید"
//           primary="شرکت آریا"
//           secondary="۰۹۱۲۳۴۵۶۷۸۹"
//           icon={<IconUser width={24} height={24} className="text-font-brand" />}
//         />
//       </div>
//     </div>
//   );
// }

function HeroVisual() {
  return (
    <>
      <div
        aria-hidden
        className="hero-fade pointer-events-none absolute top-0 left-0 size-[450px] -translate-1/4"
      >
        <div className="bg-primary-50 absolute top-1/2 left-1/2 size-[520px] -translate-1/2 rounded-full" />
        <div className="bg-surface-brandMuted  absolute inset-0 rounded-full" />
        <div className="border-border-brand bg-surface-defaultWhite absolute top-1/2 left-1/2 size-[380px] -translate-1/2 rounded-full border" />
      </div>
      {/* In-flow box so this circle anchors to the column, not the hero section */}
      <div aria-hidden className="pointer-events-none relative size-full">
        {/* Ring between a 379px and a concentric 296px circle; the centre is transparent */}
        <div className="hero-fade bg-surface-brandSubtle absolute top-[70%] left-3/4 size-[379px] -translate-1/2 rounded-full [mask-image:radial-gradient(circle_at_center,transparent_148px,black_148px)]" />

        <div className="hero-rise hero-hover absolute top-[52%] left-[52%] aspect-[16/10] w-[78%] -translate-1/2 -rotate-15 [--hero-duration:900ms] hover:z-2 lg:w-[76%]">
          <div className="hero-lift border-border-brandSubtle size-full overflow-hidden rounded-2xl border shadow-xl">
            {/* eslint-disable-next-line @next/next/no-img-element -- hero needs full-res original, no optimizer */}
            <img
              src="/images/public/hero/dashboard.png"
              alt=""
              decoding="async"
              fetchPriority="high"
              className="size-full max-w-none object-cover object-top"
            />
          </div>
        </div>

        <FloatingCard
          className="hero-rise hero-hover absolute top-[23%] left-[72%] w-max -translate-1/2 scale-60 rotate-14 [--hero-delay:200ms] sm:left-[78%] sm:scale-65 lg:top-[25%] lg:left-[68%] lg:scale-85 xl:top-[22%] xl:left-[75%] xl:scale-100"
          title="پیام جدید"
          primary="مشتری جدید ثبت شد"
          secondary="۱۰:۳۲"
          icon={<IconBell width={24} height={24} className="text-font-brand" />}
        />

        <FloatingCard
          className="hero-rise hero-hover absolute top-[82%] left-[27%] w-max -translate-1/2 scale-60 rotate-14 [--hero-delay:350ms] sm:left-[20%] sm:scale-65 lg:top-[76%] lg:left-[30%] lg:scale-85 xl:top-[79%] xl:left-[22%] xl:scale-100"
          title="مشتری جدید"
          primary="شرکت آریا"
          secondary="۰۹۱۲۳۴۵۶۷۸۹"
          icon={<IconUser width={24} height={24} className="text-font-brand" />}
        />
      </div>
    </>
  );
}

function HeroCopy() {
  const { push } = useRouter();

  return (
    <div className="gap-32x py-32x px-24x sm:max-lg:py-16x lg:px-64x flex w-full flex-col items-start justify-center text-right">
      <span className="bg-secondary-500 body-md text-font-inverse px-24x py-8x rounded-full">
        ویژه تابلوسازان؛ از کارگاه تا رشد کسب‌وکار
      </span>

      <p className="heading-b1 text-primary-500">تابلویار</p>

      <div className="gap-8x flex flex-col items-start">
        <p className="heading-b3 text-font-default">کارگاهت را مدیریت کن؛</p>
        <div className="gap-4x pb-8x relative flex flex-col items-start">
          <p className="heading-b3 text-font-default">هیچ فرصتی را</p>
          <p className="heading-b3 text-primary-700">از دست نده.</p>
          <Image
            src="/images/public/hero/underline.svg"
            alt=""
            width={142}
            height={6}
            className="absolute bottom-0 left-0 w-[min(100%,142px)]"
            aria-hidden
          />
        </div>
      </div>

      <p className="body-lg text-font-default max-w-[34rem]">
        تابلویار فقط یک نرم‌افزار نیست؛ همراهی‌ست برای اینکه مشتری‌ها را بهتر
        بشناسی، پیگیری‌ها را به‌موقع انجام بدهی و هر سفارش را با خیال راحت جلو
        ببری.
      </p>

      <div className="gap-8x flex w-full flex-col items-stretch sm:flex-row sm:items-center">
        <Button
          shape="rounded"
          size="lg"
          className="w-full sm:w-auto"
          onPress={() => push("/sign-up")}
        >
          شروع استفاده از تابلویار
        </Button>
        <Button
          variant="outlined"
          color="ghost"
          shape="rounded"
          size="lg"
          className="w-full sm:w-auto"
          iconLeft={<IconArrowLeft width={24} height={24} />}
          onPress={() => push("/features")}
        >
          مشاهده امکانات تابلویار
        </Button>
      </div>

      <div className="gap-8x flex w-full items-center">
        <div className="flex shrink-0 items-center">
          {AVATARS.map((src, index) => (
            <span
              key={src}
              className={[
                "relative size-8 overflow-hidden rounded-full shadow-xs",
                index === 0 ? "-me-16x z-[2]" : "z-[1]",
              ].join(" ")}
            >
              <Image
                src={src}
                alt=""
                width={32}
                height={32}
                className="size-full object-cover"
              />
            </span>
          ))}
          <span className="body-xs text-font-default -ms-16x relative z-0 flex size-9 items-center justify-center rounded-full bg-neutral-100 shadow-xs">
            س
          </span>
        </div>
        <p className="body-base text-font-default flex-1 text-right sm:flex-none">
          برای تابلوسازهایی که می‌خواهند حرفه‌ای‌تر رشد کنند.
        </p>
      </div>
    </div>
  );
}

const Hero = () => {
  return (
    <section className="from-surface-defaultWhite via-primary-50 to-surface-defaultWhite relative flex min-h-[calc(100svh-var(--navbar-height))] flex-col justify-center overflow-hidden bg-linear-to-b via-50% sm:max-lg:min-h-0">
      <div className="lg:gap-24x flex min-h-0 flex-1 flex-col-reverse lg:flex-row lg:items-center">
        <div className="z-1 w-full flex-1">
          <HeroCopy />
        </div>
        <div className="aspect-[9/10] min-h-0 w-full shrink-0 self-stretch sm:mx-auto sm:aspect-[3/2] sm:max-w-[460px] md:max-w-[500px] lg:mx-0 lg:aspect-auto lg:max-w-none lg:flex-1">
          <HeroVisual />
        </div>
      </div>
    </section>
  );
};

export default Hero;
