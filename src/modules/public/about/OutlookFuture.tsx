import SectionTitle from "@/components/SectionTitle";
const OutlookFuture = () => {
  return (
    <section className="bg-surface-default py-40x lg:py-96x">
      <div className="home-section-x gap-40x flex flex-col">
        <div className="gap-24x flex flex-col">
          <h6 className="heading-b6 text-font-brand">نگاه ما به آینده</h6>
          <SectionTitle as="h5">
              از مدیریت پراکنده تا مسیری روشن برای رشد
            </SectionTitle>
          <p className="body-base">
            ما باور داریم رشد یک کسب‌وکار فقط به جذب مشتریان جدید وابسته نیست؛
            حفظ ارتباط با مشتریان فعلی، پیگیری دقیق فرصت‌ها و مدیریت بهتر
            سفارش‌ها نیز در آن نقش دارند.
          </p>
          <p className="body-base">
            به همین دلیل، مسیر توسعه تابلویار بر بهبود تجربه استفاده، کاربردی‌تر
            کردن ابزارهای مدیریت فروش و ایجاد دید بهتر نسبت به ارتباط با مشتریان
            متمرکز است.
          </p>
        </div>
        <div className="py-8x ps-8x heading-b5 border-border-brand  text-font-brand border-r-[2.5px]">
          تابلویار می‌خواهد همراهی کاربردی برای مدیریت بهتر کارهای امروز و آماده
          شدن برای فرصت‌های فردا باشد.
        </div>
      </div>
    </section>
  );
};

export default OutlookFuture;
