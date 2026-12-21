import PaymentVerify from "@/modules/dashboard/wallet/PaymentVerify";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "نتیجه پرداخت",
};

const page = () => {
  return <PaymentVerify />;
};

export default page;
