import SectionTitle from "@/components/SectionTitle";
import BlogCard from "@/modules/public/home/blog/BlogCard";
import { blogArticleHref } from "./blogLinks";
import { BLOG_ARTICLES, BLOG_IMAGE } from "./blogMock";

const AllBlogs = () => {
  return (
    <section className="gap-16x flex flex-col items-start">
      <SectionTitle className="flex-row-reverse! items-center">
        همه مقالات{" "}
        <span className="body-base text-font-neutral">
          ({BLOG_ARTICLES.length.toLocaleString("fa-IR")} مقاله)
        </span>
      </SectionTitle>
      <div className="gap-16x grid w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {BLOG_ARTICLES.map((article) => (
          <BlogCard
            key={article.id}
            {...article}
            imageSrc={BLOG_IMAGE}
            href={blogArticleHref(article.id)}
            className="w-full"
          />
        ))}
      </div>
    </section>
  );
};

export default AllBlogs;