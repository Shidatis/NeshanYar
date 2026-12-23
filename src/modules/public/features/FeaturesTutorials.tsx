import SectionTitle from "@/components/SectionTitle";
import HelpTabs from "@/modules/dashboard/help/HelpTabs";
import TutorialsSliderSkeleton from "@/modules/dashboard/help/TutorialsSliderSkeleton";
import { MediaService } from "@/SSRFetchs/media.service";
import { Suspense } from "react";

export const FeaturesTutorialsSkeleton = () => (
  <TutorialsSliderSkeleton withTabs />
);

const FeaturesTutorialsData = async () => {
  // TODO: بعداً ویدیوهای صفحه امکانات را از displayPage: "features" بگیر؛ فعلاً موقتاً از صفحه راهنما داشبورد.
  const items = await MediaService.GetVideos({ displayPage: "help" });
  return <HelpTabs displayPage="help" initialItems={items} />;
};

const FeaturesTutorials = () => {
  return (
    <section
      data-snap
      className="home-screen home-section-x py-48x lg:py-64x gap-40x flex flex-col"
    >
      <div className="gap-8x flex max-w-[40rem] flex-col">
        <p className="heading-b6 text-font-brand">آموزش</p>
        <SectionTitle>فیلم‌های آموزشی پلتفرم</SectionTitle>
        <p className="body-base text-font-default">
          از این بخش می‌توانید نحوه کار پلتفرم را در ویدئوهای آموزشی کوتاه مشاهده
          کنید.
        </p>
      </div>

      <Suspense fallback={<FeaturesTutorialsSkeleton />}>
        <FeaturesTutorialsData />
      </Suspense>
    </section>
  );
};

export default FeaturesTutorials;
