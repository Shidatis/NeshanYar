import { AllTab } from "st/constants/tabular";

/** Mock articles have no slug yet: the detail route uses the 1-based position as id. */
export const blogArticleHref = (id: number | string) =>
  `${AllTab.blog.link}/${id}`;