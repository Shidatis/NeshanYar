import AllFaqs from "@/modules/public/faq/AllFaqs";
import FaqHero from "@/modules/public/faq/FaqHero";
import { publicMetadata } from "@/constants/publicSeo";
import { FaqService } from "@/SSRFetchs/faq.service";

export const metadata = publicMetadata({
  title: "سوالات متداول",
  description:
    "پاسخ سؤال‌های متداول درباره تابلویار، امکانات، مدیریت مشتریان، فرصت‌های فروش، اشتراک و پشتیبانی.",
  path: "/faq",
});

const page = async () => {
  const faqs = await FaqService.GetAll({ displayLocation: "faq" });

  return (
    <main className="w-full">
      <FaqHero />
      <AllFaqs items={faqs} />
    </main>
  );
};

export default page;
