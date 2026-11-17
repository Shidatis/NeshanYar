import { AllTab } from "st/constants/tabular";

export const blogArticleHref = (slug: number | string) =>
  `${AllTab.blog.link}/articles/${slug}`;
