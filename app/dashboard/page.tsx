import UserDashboard from "@/modules/dashboard/home/UserDashboard";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "داشبورد",
};

const page = () => {
  return <UserDashboard />;
};

export default page;
