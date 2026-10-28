import FeaturesOverview from "@/modules/public/features/FeaturesOverview";
import IntegratedPath from "@/modules/public/features/IntegratedPath";
import FeatureSteps from "@/modules/public/features/feature-step/FeatureSteps";
import FeaturesHero from "@/modules/public/features/hero/FeaturesHero";

export default function FeaturesPage() {
  return (
    <main data-snap-page className="w-full">
      <FeaturesHero />
      <FeaturesOverview />
      <FeatureSteps />
      <IntegratedPath />
    </main>
  );
}
