import AdminConversationChat from "@/modules/admin/conversations/AdminConversationChat";
import { ChatSocketProvider } from "@/modules/dashboard/chat/ChatSocketProvider";
import type { Metadata } from "next";
import { DefaultPageProps } from "st/types/elementTypes";

export const metadata: Metadata = {
  title: "گفتگوی پرونده وام",
};

const AdminConversationPage = async ({
  params,
}: DefaultPageProps<{ id: string }>) => {
  const { id } = await params;

  return (
    <ChatSocketProvider
      url={process.env.NEXT_PUBLIC_API_URL!}
      namespace="/customer-chat"
      withCredentials
    >
      <AdminConversationChat loanId={id} />
    </ChatSocketProvider>
  );
};

export default AdminConversationPage;
