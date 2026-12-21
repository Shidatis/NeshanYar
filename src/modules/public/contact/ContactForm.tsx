import SectionTitle from "@/components/SectionTitle";
import Image from "next/image";
import { IMAGE_HOVER_ZOOM } from "../home/cardSurface";
import ContactFormFields from "./ContactFormFields";

const ContactForm = () => {
  return (
    <section
      id="contact-form"
      className="bg-surface-default py-40x lg:py-96x scroll-mt-24"
    >
      <div className="home-section-x gap-40x flex flex-col">
        <div className="gap-24x flex flex-col">
          <p className="heading-b6 text-font-brand">فرم تماس با ما</p>
          <SectionTitle>پیامت رو برای ما بفرست</SectionTitle>
          <p className="body-base">
            موضوعت را انتخاب کن و توضیحاتت را برای ما بنویس. با دریافت اطلاعات
            کامل‌تر، بررسی و پیگیری درخواستت آسان‌تر خواهد بود.
          </p>
        </div>
        <div className="gap-40x flex">
          <div className="rounded-16r group relative hidden basis-1/2 overflow-hidden lg:block">
            <Image
              src="/images/public/contact/contact-image.webp"
              alt=""
              fill
              sizes="(min-width: 1800px) 860px, 50vw"
              className={`object-cover ${IMAGE_HOVER_ZOOM}`}
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-black/20"
            />
          </div>
          <ContactFormFields />
        </div>
      </div>
    </section>
  );
};

export default ContactForm;
