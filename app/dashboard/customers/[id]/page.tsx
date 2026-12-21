import CustomerDetail from "@/modules/dashboard/customers/details/CustomerDetail";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "جزئیات مشتری",
};

const page = () => {
  return <CustomerDetail />;
};

export default page;
