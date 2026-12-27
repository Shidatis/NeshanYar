import Assistant from "@/modules/dashboard/assistant/Assistant";
import { notFound } from "next/navigation";

export const metadata = { title: "دستیار شخصی" };
export default function Page() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Assistant />;
}
