import { ChatSocketProvider } from "@/modules/dashboard/chat/ChatSocketProvider";
import type { Metadata } from "next";
import CustomerChat from "src/modules/public/chat/CustomerChat";

export const metadata: Metadata = {
  robots: { index: false, follow: false }, // لینک نباید ایندکس شود
  referrer: "no-referrer", // توکن در Referer نشت نکند
};

export default async function Page({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params; // اگر Next 14 است، params مستقیم است
  return (
    <ChatSocketProvider
      url={process.env.NEXT_PUBLIC_API_URL!} // https://tamp-back.namta.ir
      namespace="/customer-chat"
      token={token}
    >
      <CustomerChat token={token} />
    </ChatSocketProvider>
  );
}
