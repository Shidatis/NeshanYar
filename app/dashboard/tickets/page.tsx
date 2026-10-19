import Tickets from "@/modules/dashboard/tickets/Tickets";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "تیکت‌ها",
};

const page = () => {
  return <Tickets />;
};

export default page;
