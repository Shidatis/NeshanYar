import ContactCategory from "@/modules/public/contact/ContactCategory";
import ContactFaqs from "@/modules/public/contact/ContactFaqs";
import ContactForm from "@/modules/public/contact/ContactForm";
import ContactHero from "@/modules/public/contact/ContactHero";
import ContactWay from "@/modules/public/contact/ContactWay";
import ResponseHoursContact from "@/modules/public/contact/ResponseHoursContact";
import React from "react";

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
