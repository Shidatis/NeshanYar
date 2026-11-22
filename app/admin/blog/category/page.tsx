import AdminBlogCategoryFilter from "@/modules/admin/blogCategory/AdminBlogCategoryFilter";
import AdminBlogCategoryList from "@/modules/admin/blogCategory/AdminBlogCategoryList";
import CreateBlogCategory from "@/modules/admin/blogCategory/CreateBlogCategory";
import { IconDocuments } from "icons";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";

const AdminCategoryBlogPage = () => {
  return (
    <ListContainer
      url={GetApi.adminBlogCategories.url}
      queryKey={GetApi.adminBlogCategories.key}
      defaultFilters={{ isActive: true }}
      hasPagination={false}
    >
      <div className="gap-16x p-16x flex flex-col">
        <div className="flex justify-between">
          <div className="gap-8x flex flex-col">
            <div className="gap-8x flex items-center">
              <IconDocuments />
              <h5 className="heading-b5">دسته‌بندی‌ها</h5>
            </div>
            <p className="body-base">
              موضوعات و کلیدواژه‌های مقالات را مدیریت کنید تا محتوای وبلاگ منظم
              و قابل جست‌وجو باشد.
            </p>
          </div>
          <CreateBlogCategory />
        </div>
        <AdminBlogCategoryFilter />
        <AdminBlogCategoryList />
      </div>
    </ListContainer>
  );
};

export default AdminCategoryBlogPage;
