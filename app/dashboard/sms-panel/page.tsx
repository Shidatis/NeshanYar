import SmsPanel from "@/modules/dashboard/sms-panel/SmsPanel";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "پنل پیامکی",
};

const page = () => {
  return <SmsPanel />;
};

export default page;
