import { BlogService } from "@/SSRFetchs/blog.service";
import BlogCard from "./BlogCard";
import { blogArticleHref } from "../../blog/blogLinks";

const blogListClassName =
  "gap-16x 3xl:grid-cols-4 3xl:[&>*:nth-child(n+4)]:flex auto-cols-[300px] grid-flow-col overflow-x-auto pb-4 max-lg:grid lg:grid lg:auto-cols-auto lg:grid-flow-row lg:grid-cols-3 lg:overflow-visible lg:[&>*:nth-child(n+4)]:hidden";

const Skeleton = ({ className }: { className: string }) => (
  <div
    aria-hidden
    className={`bg-surface-subtle animate-pulse rounded-12r ${className}`}
  />
);

export const BlogDataSkeleton = () => (
  <div aria-label="در حال بارگذاری مقالات" className={blogListClassName}>
    {Array.from({ length: 4 }, (_, index) => (
      <div
        key={index}
        className="border-border-subtle rounded-16r p-16x gap-16x flex min-h-[470px] w-[300px] max-w-full shrink-0 flex-col border lg:w-auto"
      >
        <Skeleton className="h-[250px] w-full" />
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-24" />
        </div>
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-12 w-full" />
        <div className="mt-auto flex items-center justify-between">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="h-10 w-24" />
        </div>
      </div>
    ))}
  </div>
);

const BlogData = async () => {
  const recentBlogData =
    (
      await BlogService.GetAll({
        page: 1,
        limit: 4,
      })
    )?.data?.items ?? [];

  return (
    <div className={blogListClassName}>
      {recentBlogData.map((article) => (
        <BlogCard
          key={article.id}
          title={article.title}
          description={article.shortDescription}
          readingTime={article.readingTimeMinutes}
          imageSrc={article.featuredImageUrl}
          category={article.category.title}
          publishedAt={article.publishedAt}
          author={article.author.fullName}
          href={blogArticleHref(article.slug)}
          authorImageSrc={article?.author?.avatarUrl}
        />
      ))}
    </div>
  );
};

export default BlogData;
