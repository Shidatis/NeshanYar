import AdminFaqFilter from "@/modules/admin/faqs/AdminFaqFilter";
import AdminFaqList from "@/modules/admin/faqs/AdminFaqList";
import AdminFaqHeader from "@/modules/admin/faqs/AdminFaqHeader";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";

const AdminFaqPage = () => {
  return (
    <ListContainer url={GetApi.adminFaqs.url} queryKey={GetApi.adminFaqs.key}>
      <div className="p-16x gap-16x grid min-w-0 grid-cols-1 md:p-0">
        <AdminFaqHeader />
        <AdminFaqFilter />
        <AdminFaqList />
      </div>
    </ListContainer>
  );
};

export default AdminFaqPage;
