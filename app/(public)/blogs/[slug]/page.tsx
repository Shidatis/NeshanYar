import { BlogService } from "@/SSRFetchs/blog.service";
import { blogArticleHref } from "@/modules/public/blog/blogLinks";
import BlogDetail from "@/modules/public/blog/detail/BlogDetail";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type BlogDetailPageProps = {
  params: Promise<{ slug: string }>;
};

const getArticle = async (slug: string) =>
  (await BlogService.GetDetail(slug))?.data;

export const generateMetadata = async ({
  params,
}: BlogDetailPageProps): Promise<Metadata> => {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) return { title: "مقاله یافت نشد" };

  return {
    title: article.seoTitle || article.title,
    description: article.metaDescription || article.shortDescription,
    keywords: article.tags,
    alternates: { canonical: blogArticleHref(article.slug) },
    openGraph: {
      type: "article",
      title: article.seoTitle || article.title,
      description: article.metaDescription || article.shortDescription,
      publishedTime: article.publishedAt,
      images: article.featuredImageUrl
        ? [
            {
              url: article.featuredImageUrl,
              alt: article.imageAlt || article.title,
            },
          ]
        : undefined,
    },
  };
};

const BlogDetailPage = async ({ params }: BlogDetailPageProps) => {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) notFound();

  return <BlogDetail article={article} />;
};

export default BlogDetailPage;
