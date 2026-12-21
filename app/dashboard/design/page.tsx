import SketchPage from "@/modules/dashboard/sketch/SketchPage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "طراحی",
  description: "طراحی",
};

export default function Page() {
  return <SketchPage />;
}
