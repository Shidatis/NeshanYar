import Hero from "@/modules/public/main/hero/Hero";
import JourneySteps from "@/modules/public/main/journey/JourneySteps";
import ProblemsSection from "@/modules/public/main/problems/ProblemsSection";

export default function Page() {
  return (
    <main className="w-full">
      <Hero />
      <JourneySteps />
      <ProblemsSection />
    </main>
  );
}
