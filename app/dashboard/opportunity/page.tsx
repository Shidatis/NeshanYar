import Opportunities from "@/modules/dashboard/opportunity/Opportunities";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "فرصت‌های فروش",
};

const page = () => {
  return <Opportunities />;
};

export default page;
