import AdminDocuments from "@/modules/admin/documents/AdminDocuments";
import AdminDocumentsMockList from "@/modules/admin/documents/AdminDocumentsMockList";
import type { Metadata } from "next";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = {
  title: AllTab.adminDocuments.label,
};

const page = () => {
  return (
    <AdminDocumentsMockList>
      <AdminDocuments />
    </AdminDocumentsMockList>
  );
};

export default page;
