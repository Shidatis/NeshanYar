import SectionTitle from "@/components/SectionTitle";
import HelpTabs from "@/modules/dashboard/help/HelpTabs";
import {
  TUTORIAL_CARD_THUMB_ASPECT_CLASS,
  TUTORIAL_SKELETON_SLIDE_CLASS,
} from "@/modules/dashboard/help/tutorials.layout";
import { MediaService } from "@/SSRFetchs/media.service";
import { Suspense } from "react";

export const FeaturesTutorialsSkeleton = () => (
  <div
    aria-label="در حال بارگذاری آموزش‌ها"
    className="gap-24x flex w-full flex-col"
  >
    <div
      aria-hidden
      className="bg-surface-subtle rounded-12r h-12 w-full animate-pulse"
    />
    <div aria-hidden className="gap-16x flex w-full overflow-hidden">
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          className={`border-border-subtle bg-surface-defaultWhite gap-12x rounded-16r p-12x flex shrink-0 flex-col border ${TUTORIAL_SKELETON_SLIDE_CLASS}`}
        >
          <div
            className={`bg-surface-subtle ${TUTORIAL_CARD_THUMB_ASPECT_CLASS} w-full animate-pulse rounded-12r`}
          />
          <div className="bg-surface-subtle h-5 w-4/5 animate-pulse rounded-full" />
          <div className="bg-surface-subtle h-4 w-1/2 animate-pulse rounded-full" />
        </div>
      ))}
    </div>
  </div>
);

const FeaturesTutorialsData = async () => {
  const items = await MediaService.GetVideos({ displayPage: "features" });
  return <HelpTabs displayPage="features" initialItems={items} />;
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
