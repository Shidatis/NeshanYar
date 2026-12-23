import AdminDocuments from "@/modules/admin/documents/AdminDocuments";
import type { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = {
  title: AllTab.adminDocuments.label,
};

const URL_FILTER_KEYS = ["search", "plan", "status", "sortDir"] as const;

const page = () => {
  return (
    <ListContainer
      url={GetApi.adminUserDocuments.url}
      queryKey={GetApi.adminUserDocuments.key}
      defaultPageSize={10}
      defaultFilters={{ sortDir: "desc" }}
      urlFilterPrefix="f_"
      urlFilterKeys={URL_FILTER_KEYS}
    >
      <AdminDocuments />
    </ListContainer>
  );
};

export default page;
