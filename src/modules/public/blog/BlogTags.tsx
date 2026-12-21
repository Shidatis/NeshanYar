import { BlogService } from "@/SSRFetchs/blog.service";
import BlogTagsFilter from "./BlogTagsFilter";

const BlogTags = async () => {
  const items = (await BlogService.GetAllCategories())?.data;
  return <BlogTagsFilter items={items ?? []} />;
};

export default BlogTags;
