import SectionTitle from "@/components/SectionTitle";
import { BLOGS_PER_PAGE, BlogService } from "@/SSRFetchs/blog.service";
import AllBlogs from "@/modules/public/blog/AllBlogs";
import BlogFilter from "@/modules/public/blog/BlogFilter";
import BlogHero from "@/modules/public/blog/BlogHero";
import BlogTags from "@/modules/public/blog/BlogTags";
import FeaturedBlog from "@/modules/public/blog/FeaturedBlog";
import { publicMetadata } from "@/constants/publicSeo";
import {
  blogListHref,
  getBlogListQuery,
  type BlogListSearchParams,
} from "@/modules/public/blog/blogLinks";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  AllBlogsSkeleton,
  BlogTagsSkeleton,
  FeaturedBlogsSkeleton,
} from "@/modules/public/blog/BlogLoading";

type BlogPageProps = {
  searchParams: Promise<BlogListSearchParams>;
};

export async function generateMetadata({ searchParams }: BlogPageProps) {
  const query = getBlogListQuery(await searchParams);
  const isFiltered = query.search || query.categorySlug || query.sort === "oldest";

  return {
    ...publicMetadata({
      title: query.page === 1 ? "مقالات" : `مقالات، صفحهٔ ${query.page}`,
      description:
        "مقالات و راهنماهای کاربردی تابلویار درباره مدیریت مشتری، پیگیری فروش و ساماندهی پروژه‌های تابلوسازی.",
      path: blogListHref(query),
    }),
    ...(isFiltered && { robots: { index: false, follow: true } }),
  };
}

const BlogPage = async ({ searchParams }: BlogPageProps) => {
  const query = getBlogListQuery(await searchParams);
  const listing = BlogService.GetAll(query);

  if (query.page > 1) {
    const result = await listing;
    if (result && query.page > Math.ceil(result.data.total / BLOGS_PER_PAGE)) {
      notFound();
    }
  }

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
        <div id="all-blogs" className="scroll-mt-24">
          <Suspense key={blogListHref(query)} fallback={<AllBlogsSkeleton />}>
            <AllBlogs query={query} listing={listing} />
          </Suspense>
        </div>
      </div>
    </main>
  );
};

export default BlogPage;
