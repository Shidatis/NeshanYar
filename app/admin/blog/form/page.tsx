import AdminBlogForm from "@/modules/admin/blog/detail/AdminBlogForm";
import { DefaultPageProps } from "st/types/elementTypes";

const AdminCreateOrEditPage = async ({ searchParams }: DefaultPageProps) => {
  const id = (await searchParams)?.id as string
  return <AdminBlogForm id={id} />;
};

export default AdminCreateOrEditPage;
