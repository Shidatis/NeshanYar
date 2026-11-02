import SectionTitle from "@/components/SectionTitle";
import BlogCard from "@/modules/public/home/blog/BlogCard";
import React from "react";
import { blogArticleHref } from "./blogLinks";
import { BLOG_ARTICLES, BLOG_IMAGE } from "./blogMock";

const FEATURED = BLOG_ARTICLES.slice(0, 2);

const FeaturedBlog = () => {
  return (
    <section className="gap-16x flex flex-col items-start">
      <SectionTitle className="flex-row-reverse! items-center">
        مقالات منتخب
      </SectionTitle>
      <div className="gap-16x grid w-full grid-cols-1 lg:grid-cols-2">
        {FEATURED.map((article) => (
          <BlogCard
            key={article.id}
            {...article}
            imageSrc={BLOG_IMAGE}
            href={blogArticleHref(article.id)}
            variant="horizontal"
          />
        ))}
      </div>
    </section>
  );
};

export default FeaturedBlog;