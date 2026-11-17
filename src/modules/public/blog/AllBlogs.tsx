import SectionTitle from "@/components/SectionTitle";
import BlogCard from "@/modules/public/home/blog/BlogCard";
import { blogArticleHref } from "./blogLinks";
import { BlogService, IGetAllParams } from "@/SSRFetchs/blog.service";
import BlogPagination from "./BlogPagination";

const BLOGS_PER_PAGE = 6;

const AllBlogs = async (getAllParams: IGetAllParams) => {
  const page = getAllParams.page ?? 1;
  const allBlogData = (
    await BlogService.GetAll({
      ...getAllParams,
      page,
      limit: BLOGS_PER_PAGE,
    })
  )?.data;
  const allBlog = allBlogData?.items ?? [];
  const total = allBlogData?.total ?? 0;

  return (
    <section
      id="all-blogs"
      className="gap-16x scroll-mt-24 flex flex-col items-start"
    >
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
        <BlogPagination
          currentPage={page}
          totalItems={total}
          itemsPerPage={BLOGS_PER_PAGE}
        />
      )}
    </section>
  );
};

export default AllBlogs;
