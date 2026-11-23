import SectionTitle from "@/components/SectionTitle";
import BlogCard from "@/modules/public/home/blog/BlogCard";
import { blogArticleHref, type BlogListQuery } from "./blogLinks";
import { BLOGS_PER_PAGE, type BlogService } from "@/SSRFetchs/blog.service";
import BlogPagination from "./BlogPagination";

type AllBlogsProps = {
  query: BlogListQuery;
  listing: ReturnType<typeof BlogService.GetAll>;
};

const AllBlogs = async ({ query, listing }: AllBlogsProps) => {
  const allBlogData = (await listing)?.data;
  const allBlog = allBlogData?.items ?? [];
  const total = allBlogData?.total ?? 0;

  return (
    <section className="gap-16x flex flex-col items-start">
      <SectionTitle className="flex-row-reverse! items-center">
        همه مقالات{" "}
        <span className="body-base text-font-neutral">({total} مقاله)</span>
      </SectionTitle>
      <div className="gap-16x grid w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {allBlog.map((article) => (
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
            className="w-full"
          />
        ))}
      </div>
      {total > BLOGS_PER_PAGE && (
        <BlogPagination query={query} totalItems={total} />
      )}
    </section>
  );
};

export default AllBlogs;
