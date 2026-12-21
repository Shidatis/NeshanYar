import SectionTitle from "@/components/SectionTitle";
import BlogCard from "@/modules/public/home/blog/BlogCard";
import React from "react";
import { blogArticleHref } from "./blogLinks";
import { BlogService } from "@/SSRFetchs/blog.service";

const FeaturedBlog = async () => {
  const featuredBlogs = (await BlogService.FeaturedBlog())?.data?.slice(0, 2);
  if (featuredBlogs?.length === 0) return null;

  return (
    <section className="gap-16x flex flex-col items-start">
      <SectionTitle className="flex-row-reverse! items-center">
        مقالات منتخب
      </SectionTitle>
      <div className="gap-16x grid w-full grid-cols-1 lg:grid-cols-2">
        {featuredBlogs?.map((article) => (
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
            variant="horizontal"
          />
        ))}
      </div>
    </section>
  );
};

export default FeaturedBlog;
