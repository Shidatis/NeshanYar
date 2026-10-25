"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { IconArrowLeft, IconBell, IconUser } from "icons";
import Button from "st/components/Button";

const AVATARS = [
  "/images/public/hero/avatar-1.png",
  "/images/public/hero/avatar-2.png",
] as const;

/** Hides the image only while it is still downloading (JS-only), then fades it in */
function markPending(img: HTMLImageElement | null) {
  if (img && !img.complete) img.dataset.pending = "";
}

function revealImage(event: React.SyntheticEvent<HTMLImageElement>) {
  delete event.currentTarget.dataset.pending;
}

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
          <p className="heading-b6 text-font-brand whitespace-nowrap">
            {title}
          </p>
          <div className="body-xs gap-16x flex items-center whitespace-nowrap">
            <span className="text-font-default">{primary}</span>
            <span className="text-font-neutral">{secondary}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function HeroVisual() {
  return (
    <>
      <div className="grid size-full">
        <div
          aria-hidden
          className="pointer-events-none relative [grid-area:1/1]"
        >
          <div className="hero-fade bg-surface-brandSubtle  absolute top-[70%] left-3/4 size-[379px] -translate-1/2 rounded-full [mask-image:radial-gradient(circle_at_center,transparent_148px,black_148px)]" />
        </div>
        <div
          aria-hidden
          className="hero-fade pointer-events-none absolute top-0 left-0 size-[450px] -translate-1/4"
        >
          <div className="bg-primary-50 absolute top-1/2 left-1/2 size-[520px] -translate-1/2 rounded-full" />
          <div className="bg-surface-brandMuted  absolute inset-0 rounded-full" />
          <div className="border-border-brand bg-surface-defaultWhite absolute top-1/2 left-1/2 size-[380px] -translate-1/2 rounded-full border" />
        </div>
        <div
          aria-hidden
          className="pointer-events-none relative [grid-area:1/1]"
        >
          <div className="hero-rise hero-hover absolute top-[52%] left-[52%] aspect-[16/10] w-[78%] -translate-1/2 -rotate-15 [--hero-duration:900ms] hover:z-2 lg:w-[76%]">
            <div className="hero-lift hero-tilt border-border-brandSubtle relative size-full overflow-hidden rounded-2xl border shadow-xl">
              <Image
                src="/images/public/hero/dashboard.png"
                alt=""
                fill
                preload
                sizes="(min-width: 1024px) 40vw, (min-width: 640px) 400px, 80vw"
                className="object-cover object-top"
              />
            </div>
          </div>

          <FloatingCard
            className="hero-rise hero-hover absolute top-[23%] left-[72%] w-max -translate-1/2 scale-60 rotate-14 [--hero-delay:200ms] sm:left-[78%] sm:scale-65 lg:top-[25%] lg:left-[68%] lg:scale-85 xl:top-[22%] xl:left-[75%] xl:scale-100"
            title="پیام جدید"
            primary="مشتری جدید ثبت شد"
            secondary="۱۰:۳۲"
            icon={
              <IconBell width={24} height={24} className="text-font-brand" />
            }
          />

          <FloatingCard
            className="hero-rise hero-hover absolute top-[82%] left-[27%] w-max -translate-1/2 scale-60 rotate-14 [--hero-delay:350ms] sm:left-[20%] sm:scale-65 lg:top-[76%] lg:left-[30%] lg:scale-85 xl:top-[79%] xl:left-[22%] xl:scale-100"
            title="مشتری جدید"
            primary="شرکت آریا"
            secondary="۰۹۱۲۳۴۵۶۷۸۹"
            icon={
              <IconUser width={24} height={24} className="text-font-brand" />
            }
          />
        </div>
      </div>
    </>
  );
}

function HeroCopy() {
  const { push } = useRouter();

  return (
    <div className="gap-32x py-32x px-24x sm:max-lg:py-16x lg:px-64x flex w-full flex-col items-start justify-center text-right xl:ps-[200px]">
      <span className="hero-wipe body-md text-font-inverse px-24x py-8x rounded-full">
        ویژه تابلوسازان؛ از کارگاه تا رشد کسب‌وکار
      </span>

      <p className="heading-b1 font-kahroba! text-primary-500 font-black!">
        تابلویار
      </p>

      <div className="gap-8x flex flex-col items-start">
        <p className="heading-b3 font-kahroba! text-font-default font-bold!">
          کارگاهت را مدیریت کن؛
        </p>
        <div className="gap-4x pb-8x relative flex flex-col items-start">
          <p className="heading-b3 font-kahroba! text-font-default font-medium!">
            هیچ فرصتی را
          </p>
          <p className="heading-b3 font-kahroba! text-primary-700 font-medium!">
            از دست نده.
          </p>
          <span
            aria-hidden
            className="bg-primary-700 absolute bottom-0 left-0 h-[6px] w-[min(100%,142px)] [clip-path:polygon(2%_0,100%_50%,2%_100%,0_75%,0_25%)]"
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
          className="motion fast w-full ease-in-out hover:scale-106 sm:w-auto "
          onPress={() => push("/sign-up")}
        >
          شروع استفاده از تابلویار
        </Button>
        <Button
          variant="outlined"
          color="ghost"
          shape="rounded"
          size="lg"
          className="motion fast w-full ease-in-out hover:scale-106 sm:w-auto "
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
                "relative size-8 overflow-hidden rounded-full bg-neutral-100 shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] hover:z-10 hover:scale-130 motion-reduce:transition-none motion-reduce:hover:scale-100",
                index === 0 ? "-me-16x z-[2]" : "z-[1]",
              ].join(" ")}
            >
              <Image
                src={src}
                alt=""
                width={32}
                height={32}
                ref={markPending}
                onLoad={revealImage}
                className="size-full object-cover transition-opacity duration-300 data-pending:opacity-0 motion-reduce:transition-none"
              />
            </span>
          ))}
          <span className="body-xs text-font-default -ms-16x relative z-0 flex size-9 items-center justify-center rounded-full bg-neutral-100 shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] hover:z-10 hover:scale-125 motion-reduce:transition-none motion-reduce:hover:scale-100">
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
