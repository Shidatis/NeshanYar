import AdminSmsPanel from "@/modules/admin/sms-panel/AdminSmsPanel";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "پنل پیامکی",
};

const page = () => {
  return <AdminSmsPanel />;
};

export default page;
