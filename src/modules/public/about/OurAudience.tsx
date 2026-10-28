import { IconCheck } from "icons";
import Button from "st/components/Button";

const items = [
  {
    title: "ثبت مشتری",
    description: "اطلاعات و سابقه ارتباط",
    btnText: " شروع ارتباط",
  },
  {
    title: "فرصت فروش",
    description: "نیازسنجی و پیگیری",
    btnText: " در جریان",
  },
  {
    title: "پیشنهاد و پیش‌فاکتور",
    description: "پیگیری نتیجه پیشنهاد",
    btnText: "تصمیم‌گیری",
  },
  {
    title: "پروژه و سفارش",
    description: "پیگیری وضعیت اجرا",
    btnText: "در حال انجام",
  },
];

const OurAudience = () => {
  return (
    <section className="py-40x lg:py-96x home-section-x gap-40x flex flex-col lg:flex-row">
      <div className="gap-40x flex basis-1/2 flex-col justify-between ">
        <div className="gap-24x flex flex-col">
          <h6 className="heading-b6 text-font-brand">مخاطبان ما</h6>
          <div className="gap-8x flex flex-col">
            <h5 className="heading-b5">
              برای تابلوسازهایی که می‌خواهند منظم‌تر رشد کنند
            </h5>
            <div className="from-primary-500 to-primary-700 h-[6px] w-10 rounded-full bg-linear-to-r" />
          </div>
          <p className="body-base">
            نشانیار برای کسب‌وکارهای تابلوسازی طراحی شده است؛ از کارگاه‌های کوچک
            و تیم‌های فروش تا مجموعه‌هایی که هم‌زمان چندین مشتری، فرصت فروش و
            پروژه را مدیریت می‌کنند.
          </p>
          <p className="body-base">
            چه بخش زیادی از کارها را شخصاً مدیریت کنید و چه اعضای مختلفی در فروش
            و اجرای سفارش‌ها نقش داشته باشند، نشانیار کمک می‌کند اطلاعات و
            پیگیری‌ها ساختارمندتر شوند.
          </p>
        </div>
        <div className="gap-16x rounded-16r p-24x  bg-surface-default flex flex-col bg-[linear-gradient(113.05deg,color-mix(in_srgb,var(--color-surface-defaultWhite)_20%,transparent)_78.65%,color-mix(in_srgb,var(--color-surface-brandMuted)_20%,transparent)_100%),linear-gradient(112.92deg,color-mix(in_srgb,var(--color-surface-brandMuted)_20%,transparent)_0%,color-mix(in_srgb,var(--color-surface-defaultWhite)_20%,transparent)_39.07%),var(--color-surface-default)]">
          <div className="gap-8x flex items-center">
            <IconCheck className="text-font-brand" />
            <p className="body-base">
              برای پیگیری فرصت‌های فروش و پیشنهادهای ارسال‌شده
            </p>
          </div>
          <div className="gap-8x flex items-center">
            <IconCheck className="text-font-brand" />
            <p className="body-base">
              برای دید روشن‌تر نسبت به سفارش‌ها و پروژه‌های جاری
            </p>
          </div>
          <div className="gap-8x flex items-center">
            <IconCheck className="text-font-brand" />
            <p className="body-base">
              برای مدیریت متمرکز اطلاعات مشتریان و سوابق ارتباط
            </p>
          </div>
        </div>
      </div>
      <div className="rounded-16r p-24x border-border-brandSubtle gap-24x  flex basis-1/2 flex-col border shadow-lg">
        <div className="flex justify-between">
          <h6 className="heading-b6">مسیر ارتباط تا پروژه</h6>
          <span className="body-xs text-font-neutral">یک نگاه روشن‌تر</span>
        </div>
        <div className="gap-16x flex flex-col">
          {items.map((it, ix) => (
            <div
              key={it.title + ix}
              className="gap-13x p-14x bg-surface-default flex items-center rounded-[14px]"
            >
              <div className="gap-12x flex grow items-center">
                <div className="rounded-12r bg-primary-500 flex h-[35px] w-[35px] items-center justify-center">
                  <span className="text-font-inverse heading-b4">{ix + 1}</span>
                </div>
                <div className="gap-2x flex flex-col">
                  <h6 className="heading-b6">{it.title}</h6>
                  <p className="body-xs text-font-neutral">{it.description}</p>
                </div>
              </div>
              <Button variant="outlined">{it.btnText}</Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OurAudience;
