import SectionTitle from "@/components/SectionTitle";
import AllBlogs from "@/modules/public/blog/AllBlogs";
import BlogFilter from "@/modules/public/blog/BlogFilter";
import BlogHero from "@/modules/public/blog/BlogHero";
import BlogTags from "@/modules/public/blog/BlogTags";
import FeaturedBlog from "@/modules/public/blog/FeaturedBlog";
import { publicMetadata } from "@/constants/publicSeo";
import { Suspense } from "react";
import {
  AllBlogsSkeleton,
  BlogTagsSkeleton,
  FeaturedBlogsSkeleton,
} from "@/modules/public/blog/BlogLoading";

type BlogPageProps = {
  searchParams: Promise<{
    page?: string;
    search?: string;
    categorySlug?: string;
    sort?: string;
  }>;
};

export const metadata = publicMetadata({
  title: "مقالات",
  description:
    "مقالات و راهنماهای کاربردی تابلویار درباره مدیریت مشتری، پیگیری فروش و ساماندهی پروژه‌های تابلوسازی.",
  path: "/blog",
});

const BlogPage = async ({ searchParams }: BlogPageProps) => {
  const {
    page: pageParam,
    search,
    categorySlug,
    sort: sortParam,
  } = await searchParams;
  const parsedPage = Number(pageParam);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const sort = sortParam === "oldest" ? "oldest" : "newest";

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
        <Suspense fallback={<BlogTagsSkeleton />}>
          <BlogTags />
        </Suspense>
        <Suspense fallback={<FeaturedBlogsSkeleton />}>
          <FeaturedBlog />
        </Suspense>
        <Suspense
          key={`${page}-${search}-${categorySlug}-${sort}`}
          fallback={<AllBlogsSkeleton />}
        >
          <AllBlogs
            page={page}
            search={search?.trim() || undefined}
            categorySlug={categorySlug || undefined}
            sort={sort}
          />
        </Suspense>
      </div>
    </main>
  );
};

export default BlogPage;
