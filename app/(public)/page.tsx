import BlogSection from "@/modules/public/home/blog/BlogSection";
import FaqSection from "@/modules/public/home/faq/FaqSection";
import Hero from "@/modules/public/home/hero/Hero";
import JourneySteps from "@/modules/public/home/journey/JourneySteps";
import PlatformAdvantage from "@/modules/public/home/platform-advantage/PlatformAdvantage";
import Pricing from "@/modules/public/home/pricing/Pricing";
import ProblemsSection from "@/modules/public/home/problems/ProblemsSection";
import SellRoadmap from "@/modules/public/home/roadmap/SellRoadmap";
import HomeTutorials from "@/modules/public/home/tutorials/HomeTutorials";
import WorkingMethod from "@/modules/public/home/working-method/WorkingMethod";
import RevealObserver from "@/components/RevealObserver";
import { publicMetadata } from "@/constants/publicSeo";

export const metadata = publicMetadata({
  title: "تابلویار | مدیریت مشتری، فرصت فروش و سفارش برای تابلوسازان",
  description:
    "تابلویار پلتفرم مدیریت کسب‌وکار تابلوسازان است؛ مشتریان، فرصت‌های فروش، پیش‌فاکتور و پروژه‌ها را در یک مسیر منظم پیگیری کن.",
  path: "/",
  absoluteTitle: true,
});

export default function Page() {
  return (
    <main className="w-full">
      <Hero />
      <HomeTutorials />
      <JourneySteps />
      <ProblemsSection />
      <SellRoadmap />
      <PlatformAdvantage />
      <WorkingMethod />
      <Pricing />
      <FaqSection />
      <BlogSection />
      <RevealObserver />
    </main>
  );
}
