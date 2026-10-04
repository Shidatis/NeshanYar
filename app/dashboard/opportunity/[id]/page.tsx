import OpportunityDetail from "@/modules/dashboard/opportunity/details/OpportunityDetail";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "جزئیات فرصت فروش",
};

const page = () => {
  return <OpportunityDetail />;
};

export default page;
