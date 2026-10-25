import Hero from "@/modules/public/home/hero/Hero";
import JourneySteps from "@/modules/public/home/journey/JourneySteps";
import ProblemsSection from "@/modules/public/home/problems/ProblemsSection";
import SellRoadmap from "@/modules/public/home/roadmap/SellRoadmap";

export default function Page() {
  return (
    <main className="w-full">
      <Hero />
      <JourneySteps />
      <ProblemsSection />
      <SellRoadmap />
    </main>
  );
}
