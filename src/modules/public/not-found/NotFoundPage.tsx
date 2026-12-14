import Image from "next/image";
import Link from "next/link";
import Button from "st/components/Button";
import { AllTab } from "st/constants/tabular";

const NotFoundPage = () => {
  return (
    <main className="home-section-x py-40x lg:py-64x flex flex-1 flex-col justify-center">
      <div className="gap-40x lg:gap-64x mx-auto flex w-full max-w-[1100px] flex-col-reverse items-center lg:flex-row lg:items-center lg:justify-between">
        <div className="gap-24x flex w-full max-w-[28rem] flex-col items-start text-right lg:max-w-[26rem]">
          <p className="heading-b3 font-kahroba! text-primary-500 font-black!">
            تابلویار
          </p>

          <span className="body-base bg-secondary-500 text-font-inverse px-16x py-8x rounded-full">
            خطای 404 · صفحه پیدا نشد
          </span>

          <div className="gap-12x flex flex-col">
            <h1 className="heading-b4  text-font-default font-bold!">
              انگار آدرس رو اشتباهی اومدی!
            </h1>
            <p className="body-md ">
              صفحه‌ای که دنبالش هستی پیدا نشد. شاید آدرسش تغییر کرده یا دیگه در
              دسترس نیست. از مسیرهای زیر می‌تونی به تابلویار برگردی.
            </p>
          </div>

          <div className="gap-12x flex w-full flex-col sm:flex-row sm:flex-wrap">
            <Link href={AllTab.home.link} className="w-full sm:w-auto">
              <Button shape="rounded" className="w-full sm:w-auto">
                بازگشت به صفحه اصلی
              </Button>
            </Link>
            <Link href={AllTab.contact.link} className="w-full sm:w-auto">
              <Button
                shape="rounded"
                variant="outlined"
                className="w-full sm:w-auto"
              >
                ارتباط با پشتیبانی
              </Button>
            </Link>
          </div>

          <Link
            href={AllTab.features.link}
            className="body-base text-font-brand hover:text-primary-600 transition-colors"
          >
            دنبال امکانات تابلویار هستی؟ مشاهده امکانات ←
          </Link>
        </div>

        <div className="relative aspect-[500/390] w-full max-w-[500px] shrink-0">
          <Image
            src="/images/404.webp"
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 500px, 90vw"
            className="object-contain"
          />
        </div>
      </div>
    </main>
  );
};

export default NotFoundPage;
