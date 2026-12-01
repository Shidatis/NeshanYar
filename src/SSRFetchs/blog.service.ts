import { IBlogDetailBase, IBlogFaq } from "@/modules/admin/blog/blog.meta";
import { GetApi } from "st/constants/api";
import { REVALIDATE_TIME } from "st/constants/constants";
import { serverFetch } from "st/lib/server-fetch";

export const BLOGS_PER_PAGE = 6;

export const BlogService = {
  GetAll: ({
    page = 1,
    limit = BLOGS_PER_PAGE,
    search,
    categorySlug,
    sort,
  }: IGetAllParams) =>
    serverFetch<{ data: { items: IBlogDetailBase[]; total: number } }>(
      GetApi.publicBlog.url,
      {
        next: {
          revalidate: REVALIDATE_TIME,
        },
      },
      {
        page,
        limit,
        search,
        categorySlug,
        sort,
      },
    ),

  GetAllCategories: () =>
    serverFetch<any>(GetApi.publicBlogCategories.url, {
      next: { revalidate: REVALIDATE_TIME },
    }),

  FeaturedBlog: () =>
    serverFetch<{ data: IBlogDetailBase[] }>(GetApi.publicFeaturedBlog.url, {
      next: { revalidate: REVALIDATE_TIME },
    }),

  GetDetail: (slug: string) =>
    serverFetch<{ data: IBlogArticleDetail }>(
      GetApi.publicBlogDetail.url(slug),
      {
        next: { revalidate: REVALIDATE_TIME },
      },
    ),
};

export type IBlogArticleDetail = IBlogDetailBase & {
  viewsCount: number;
  isFeatured: boolean;
  content: string;
  videoUrl?: string;
  seoTitle?: string;
  metaDescription?: string;
  relatedArticles: IBlogDetailBase[];
  faqs?: IBlogFaq[];
};

export interface IGetAllParams {
  page?: number;
  limit?: number;
  search?: string;
  categorySlug?: string;
  sort?: "newest" | "oldest";
}
