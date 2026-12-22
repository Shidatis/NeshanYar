import type { Metadata } from "next";
import SurveyPage from "@/modules/public/survey/SurveyPage";

export const metadata: Metadata = {
  title: "فرم مشخصات بازدید کنندگان",
  description: "فرم مشخصات بازدید کنندگان تابلویار",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <SurveyPage />;
}
