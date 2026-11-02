const PlansHero = () => {
  return (
    <section className="py-64x bg-[linear-gradient(135deg,var(--color-primary-100)_0%,var(--color-white)_30%,var(--color-white)_70%,var(--color-primary-100)_100%)]">
      <div className="home-section-x gap-32x flex flex-col items-center text-center">
        <h4 className="heading-b4 text-font-brand">اشتراک‌های تابلویار</h4>
        <div className="pb-8x relative">
          <h2 className="heading-b5">اشتراک مناسب کسب‌وکارت را انتخاب کن</h2>
          <span
            aria-hidden
            className="bg-accent-500 absolute bottom-0 left-1/2 h-[6px] w-[min(100%,240px)] -translate-x-1/2 [clip-path:polygon(2%_0,100%_50%,2%_100%,0_75%,0_25%)]"
          />
        </div>
        <p className="body-md">
          با تابلویار، مشتریان، فرصت‌های فروش و پروژه‌های تابلوسازی را منظم‌تر
          مدیریت کن. اشتراکی را انتخاب کن که با نیازهای امروز کسب‌وکارت متناسب
          باشد و مسیر رشدت را ساده‌تر کند.
        </p>
      </div>
    </section>
  );
};

export default PlansHero;
