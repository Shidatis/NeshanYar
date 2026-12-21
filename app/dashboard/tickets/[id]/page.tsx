import TicketDetail from "@/modules/dashboard/tickets/TicketDetail";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "جزئیات تیکت",
};

const page = () => {
  return <TicketDetail />;
};

export default page;
