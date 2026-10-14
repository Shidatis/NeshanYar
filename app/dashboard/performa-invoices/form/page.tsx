import PerformaInvoiceForm from "@/modules/dashboard/performaInvoices/form/PerformaInvoiceForm";
import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ثبت پیش‌فاکتور",
};

const page = () => {
  return <PerformaInvoiceForm />;
};

export default page;
