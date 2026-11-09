import SectionTitle from "@/components/SectionTitle";
import AllBlogs from "@/modules/public/blog/AllBlogs";
import BlogFilter from "@/modules/public/blog/BlogFilter";
import BlogHero from "@/modules/public/blog/BlogHero";
import BlogTags from "@/modules/public/blog/BlogTags";
import FeaturedBlog from "@/modules/public/blog/FeaturedBlog";
import { publicMetadata } from "@/constants/publicSeo";

export const metadata = publicMetadata({
  title: "مقالات",
  description:
    "مقالات و راهنماهای کاربردی تابلویار درباره مدیریت مشتری، پیگیری فروش و ساماندهی پروژه‌های تابلوسازی.",
  path: "/blog",
});

const BlogPage = () => {
  return (
    <main className="w-full">
      <BlogHero />
      <div className="py-48x lg:py-64x gap-40x home-section-x flex w-full flex-col">
        <div className="gap-24x flex flex-col">
          <p className="text-font-brand heading-b6">مقالات وبلاگ</p>
          <SectionTitle>دانش کاربردی برای کسب‌وکار تو</SectionTitle>
          <p className="body-base">
            موضوع موردنظرت را پیدا کن و از مطالب منتخب ما استفاده کن.
          </p>
        </div>
        <BlogFilter />
        <BlogTags />
        <FeaturedBlog />
        <AllBlogs />
      </div>
    </main>
  );
};

export default BlogPage;
