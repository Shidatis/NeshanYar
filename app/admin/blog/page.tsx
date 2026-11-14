  import AdminBlogFilter from "@/modules/admin/blog/list/AdminBlogFilter";
import AdminBlogTable from "@/modules/admin/blog/list/AdminBlogTable";
import BlogKpi from "@/modules/admin/blog/list/BlogKpi";
import { IconAdd, IconDocuments } from "icons";
import Button from "st/components/Button";
import { ListContainer } from "st/components/ListContainer";

const AdminBlogPage = () => {
  return (
    <ListContainer url="" queryKey={[]}>
      <div className="p-16x bg-surface-defaultWhite sticky top-0 z-50 flex shadow-sm sm:hidden">
        <Button iconLeft={<IconAdd />} className="w-full">
          افزودن مقاله جدید
        </Button>
      </div>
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
          <div className="hidden sm:block">
            <Button iconLeft={<IconAdd />}>افزودن مقاله جدید</Button>
          </div>
        </div>
        <BlogKpi />
        <AdminBlogFilter />
        <AdminBlogTable />
      </div>
    </ListContainer>
  );
};

export default AdminBlogPage;
