import FeaturesOverview from "@/modules/public/features/FeaturesOverview";
import FeaturesTutorials from "@/modules/public/features/FeaturesTutorials";
import IntegratedPath from "@/modules/public/features/IntegratedPath";
import FeatureSteps from "@/modules/public/features/feature-step/FeatureSteps";
import FeaturesHero from "@/modules/public/features/hero/FeaturesHero";
import { publicMetadata } from "@/constants/publicSeo";

export const metadata = publicMetadata({
  title: "امکانات",
  description:
    "امکانات تابلویار: مدیریت مشتریان، فرصت‌های فروش، پیگیری‌ها، پیش‌فاکتور و گزارش فروش در یک مسیر یکپارچه برای تابلوسازان.",
  path: "/features",
});

export default function FeaturesPage() {
  return (
    <main data-snap-page className="w-full">
      <FeaturesHero />
      <FeaturesTutorials />
      <FeaturesOverview />
      <FeatureSteps />
      <IntegratedPath />
    </main>
  );
}
