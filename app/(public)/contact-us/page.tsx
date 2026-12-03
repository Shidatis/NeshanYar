import ContactCategory from "@/modules/public/contact/ContactCategory";
import ContactFaqs from "@/modules/public/contact/ContactFaqs";
import ContactForm from "@/modules/public/contact/ContactForm";
import ContactHero from "@/modules/public/contact/ContactHero";
import ContactWay from "@/modules/public/contact/ContactWay";
import ResponseHoursContact from "@/modules/public/contact/ResponseHoursContact";
import React from "react";
import { publicMetadata } from "@/constants/publicSeo";

export const metadata = publicMetadata({
  title: "ارتباط با ما",
  description:
    "راه‌های ارتباط با تیم تابلویار: تماس تلفنی، ایمیل، ثبت تیکت پشتیبانی و فرم تماس با ما.",
  path: "/contact-us",
});

const ContactPage = () => {
  return (
    <main className="w-full">
      <ContactHero />
      <ContactWay />
      <ContactForm />
      <ContactCategory />
      <ResponseHoursContact />
      <ContactFaqs />
    </main>
  );
};

export default ContactPage;
