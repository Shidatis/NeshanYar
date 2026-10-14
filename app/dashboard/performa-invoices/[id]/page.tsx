import PerformaInvoiceDetail from "@/modules/dashboard/performaInvoices/details/PerformaInvoiceDetail";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "مشاهده پیش‌فاکتور",
};

const page = () => {
  return <PerformaInvoiceDetail />;
};

export default page;
