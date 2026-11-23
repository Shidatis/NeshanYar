import AdminBlogFilter from "@/modules/admin/blog/list/AdminBlogFilter";
import AdminBlogTable from "@/modules/admin/blog/list/AdminBlogTable";
import BlogKpi from "@/modules/admin/blog/list/BlogKpi";
import { IconAdd, IconDocuments } from "icons";
import Link from "next/link";
import Button from "st/components/Button";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";

const AdminBlogPage = () => {
  return (
    <ListContainer url={GetApi.adminBlogs.url} queryKey={GetApi.adminBlogs.key}>
      <div className="p-16x bg-surface-defaultWhite sticky top-0 z-50 flex shadow-sm sm:hidden">
        <Link href={AllTab.adminBlogForm.link()}>
          <Button iconLeft={<IconAdd />} className="w-full">
            افزودن مقاله جدید
          </Button>
        </Link>
      </div>
      <div className="gap-16x p-16x grid md:p-0 ">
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
            <Link href={AllTab.adminBlogForm.link()}>
              <Button iconLeft={<IconAdd />}>افزودن مقاله جدید</Button>
            </Link>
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
