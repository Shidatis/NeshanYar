import AdminTicketDetail from "@/modules/admin/tickets/AdminTicketDetail";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "جزئیات تیکت",
};

const page = () => {
  return <AdminTicketDetail />;
};

export default page;