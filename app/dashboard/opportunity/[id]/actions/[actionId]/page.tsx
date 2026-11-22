import ActionDetail from "@/modules/dashboard/opportunity/details/followUps/actionDetail/ActionDetail";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "جزئیات پیگیری",
};

const page = () => {
  return <ActionDetail />;
};

export default page;
