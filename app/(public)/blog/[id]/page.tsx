import BlogDetail from "@/modules/public/blog/detail/BlogDetail";
import { BLOG_ARTICLES, getBlogArticle } from "@/modules/public/blog/blogMock";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = () =>
  BLOG_ARTICLES.map(({ id }) => ({ id }));

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const article = getBlogArticle((await params).id);
  return { title: article?.title ?? "وبلاگ" };
};

const BlogDetailPage = async ({ params }: Props) => {
  const article = getBlogArticle((await params).id);
  if (!article) notFound();
  return <BlogDetail article={article} />;
};

export default BlogDetailPage;