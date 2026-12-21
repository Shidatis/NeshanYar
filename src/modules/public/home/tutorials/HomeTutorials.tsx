import SectionTitle from "@/components/SectionTitle";
import TutorialsSliderSkeleton from "@/modules/dashboard/help/TutorialsSliderSkeleton";
import { MediaService } from "@/SSRFetchs/media.service";
import { Suspense } from "react";
import HomeTutorialsGallery from "./HomeTutorialsGallery";

const HomeTutorialsData = async () => {
  const items = await MediaService.GetVideos();
  return <HomeTutorialsGallery items={items} />;
};

const HomeTutorials = () => {
  return (
    <section className="home-section-x gap-40x py-40x lg:py-64x flex flex-col">
      <div className="gap-8x flex max-w-[40rem] flex-col">
        <p className="heading-b6 text-font-brand">آموزش</p>
        <SectionTitle reveal>فیلم‌های آموزشی پلتفرم</SectionTitle>
        <p className="body-base text-font-default">
          از این بخش می‌توانید نحوه کار پلتفرم را در ویدئوهای آموزشی کوتاه مشاهده
          کنید.
        </p>
      </div>

      <Suspense fallback={<TutorialsSliderSkeleton />}>
        <HomeTutorialsData />
      </Suspense>
    </section>
  );
};

export default HomeTutorials;
