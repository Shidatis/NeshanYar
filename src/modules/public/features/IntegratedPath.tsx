const items = [
  {
    title: "ثبت مشتری",
    description: "اطلاعات و سوابق ارتباطی",
  },
  {
    title: "فرصت فروش",
    description: "نیاز، مذاکره و پیش‌فاکتور",
  },
  {
    title: "مدیریت پروژه",
    description: "پیگیری‌ها و وضعیت اجرا",
  },
  {
    title: "وفادارسازی",
    description: "حفظ ارتباط و پیگیری سفارش‌های بعدی",
  },
];

const IntegratedPath = () => {
  return (
    <section className="bg-surface-brandSubtle py-48x lg:py-96x">
      <div className="home-section-x gap-32x flex flex-col">
        <p className="heading-b6 text-font-accent">مسیر یکپارچه</p>
        <div className="gap-16x flex flex-col">
          <h2 className="heading-b4">
            از اولین تماس تا مشتری وفادار، ارتباط‌ها را حفظ کن
          </h2>
          <p className="body-md">
            تابلویار کمک می‌کند مراحل مختلف ارتباط با مشتری را به‌عنوان بخش‌هایی
            از یک مسیر مرتبط ببینی، نه فعالیت‌هایی جدا از هم.
          </p>
        </div>
        <div className="gap-16x flex flex-col md:flex-row">
          {items.map((it, ix) => (
            <div
              key={ix + it.title}
              className="gap-8x p-16x rounded-16r after:rounded-16r relative flex flex-col border border-transparent transition-transform duration-250 ease-out [background:linear-gradient(to_bottom,var(--color-surface-brandSubtle),var(--color-surface-secondarySubtle),var(--color-surface-brandSubtle))_padding-box,linear-gradient(to_bottom,var(--color-border-brandSubtle),var(--color-border-brand))_border-box] after:pointer-events-none after:absolute after:-inset-px after:opacity-0 after:shadow-md after:transition-opacity after:duration-250 after:ease-out hover:-translate-y-[3px] hover:after:opacity-100 motion-reduce:transition-none motion-reduce:after:transition-none motion-reduce:hover:translate-y-0 md:flex-1"
            >
              <span className="bg-surface-default body-md text-font-neutral flex size-[40px] items-center justify-center rounded-full shadow-xs">
                {ix + 1}
              </span>
              <h3 className="heading-b6 text-font-default">{it.title}</h3>
              <p className="body-base text-font-default">{it.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default IntegratedPath;
