import AboutHero from "@/modules/public/about/AboutHero";
import OurAudience from "@/modules/public/about/OurAudience";
import OurMission from "@/modules/public/about/OurMission";
import OutlookFuture from "@/modules/public/about/OutlookFuture";
import TabloyarPrinciples from "@/modules/public/about/TabloyarPrinciples";
import TabloyarStory from "@/modules/public/about/TabloyarStory";
import TabloyarValue from "@/modules/public/about/TabloyarValue";
import React from "react";
import { publicMetadata } from "@/constants/publicSeo";

export const metadata = publicMetadata({
  title: "درباره ما",
  description:
    "داستان تابلویار، مأموریت و ارزش‌های ما؛ پلتفرمی که برای مدیریت منظم‌تر کسب‌وکار تابلوسازان ساخته شده است.",
  path: "/about-us",
});

const AboutPage = () => {
  return (
    <main className="w-full">
      <AboutHero />
      <TabloyarStory />
      <OurMission />
      <TabloyarValue />
      <TabloyarPrinciples />
      <OurAudience />
      <OutlookFuture />
    </main>
  );
};

export default AboutPage;
