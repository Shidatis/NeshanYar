import AdminTicketDetail from "@/modules/admin/tickets/AdminTicketDetail";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "جزئیات تیکت",
};

const page = async ({ params }: PageProps<any>) => {
  const ticketId = (await params)?.id;
  return <AdminTicketDetail ticketId={ticketId} />;
};

export default page;
