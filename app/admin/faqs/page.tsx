import AdminFaqFilter from "@/modules/admin/faqs/AdminFaqFilter";
import AdminFaqList from "@/modules/admin/faqs/AdminFaqList";
import AdminFaqHeader from "@/modules/admin/faqs/AdminFaqHeader";
import { ListContainer } from "st/components/ListContainer";

const AdminFaqPage = () => {
  return (
    <ListContainer url="" queryKey={[""]}>
      <div className="p-16x gap-16x grid md:p-0">
        <AdminFaqHeader />
        <AdminFaqFilter />
        <AdminFaqList />
      </div>
    </ListContainer>
  );
};

export default AdminFaqPage;
