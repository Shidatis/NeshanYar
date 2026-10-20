import PerformaInvoices from "@/modules/dashboard/performaInvoices/list/PerformaInvoices";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "پیش‌فاکتورها",
};

const page = () => {
  return (
    <ListContainer
      url={GetApi.proformas.url}
      queryKey={GetApi.proformas.key}
    >
      <div className="gap-16x flex flex-col">
        <PerformaInvoices />
      </div>
    </ListContainer>
  );
};

export default page;
