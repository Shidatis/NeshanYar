import AdminBlogFilter from "@/modules/admin/blog/AdminBlogFilter";
import AdminBlogTable from "@/modules/admin/blog/AdminBlogTable";
import BlogKpi from "@/modules/admin/blog/BlogKpi";
import { IconAdd, IconDocuments } from "icons";
import Button from "st/components/Button";
import { ListContainer } from "st/components/ListContainer";

const AdminBlogPage = () => {
  return (
    <ListContainer url="" queryKey={[]}>
      <div className="gap-16x p-16x grid ">
        <div className="gap-16x flex flex-col flex-wrap justify-between sm:flex-row sm:items-center">
          <div className="gap-8x flex flex-col">
            <div className="gap-8x flex items-center">
              <IconDocuments />
              <span className="heading-b5">مدیریت مقالات</span>
            </div>
            <p className="body-base">
              مقالات وبلاگ تابلویار را ایجاد، ویرایش و منتشر کنید و وضعیت انتشار
              آن‌ها را مدیریت کنید.
            </p>
          </div>
          <Button iconLeft={<IconAdd />}>افزودن مقاله جدید</Button>
        </div>
        <BlogKpi />
        <AdminBlogFilter />
        <AdminBlogTable />
      </div>
    </ListContainer>
  );
};

export default AdminBlogPage;
