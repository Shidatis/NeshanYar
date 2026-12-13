export type MediaType = "video" | "image";

export type MediaOptionItem = {
  value: string;
  label: string;
};

export type MediaOptionsData = {
  types?: MediaOptionItem[];
  displayPages?: MediaOptionItem[];
  categories?: MediaOptionItem[];
  sorts?: MediaOptionItem[];
};

export type MediaOptionsResponse = {
  data?: MediaOptionsData;
  meta?: Record<string, unknown>;
};

export type MediaSummaryData = {
  totalCount?: number;
  imageCount?: number;
  videoCount?: number;
  totalSizeBytes?: number;
};

export type MediaSummaryResponse = {
  data?: MediaSummaryData;
  meta?: Record<string, unknown>;
};

export type MediaListItem = {
  id: string;
  title: string;
  type: MediaType;
  typeLabel: string;
  displayPage: string;
  displayPageLabel: string;
  category: string;
  categoryLabel: string;
  altText?: string | Record<string, unknown> | null;
  key: string;
  url: string;
  originalName: string;
  mimeType: string;
  size: number;
  createdAt: string;
  updatedAt: string;
};

export type MediaListData = {
  total?: number;
  page?: number;
  limit?: number;
  items?: MediaListItem[];
};

export type MediaListResponse = {
  data?: MediaListData;
  meta?: Record<string, unknown>;
};

/** Form/local shape used by MediaFormModal until create/update DTO is provided. */
export type MediaItem = {
  id: string;
  title: string;
  description: string;
  type: MediaType;
  typeLabel: string;
  category: string;
  categoryLabel: string;
  page: string;
  pageLabel: string;
  date: string;
  fileSize: string;
  fileName: string;
  imageSrc: string;
  link: string;
};

export type MediaFormValues = {
  title: string;
  description: string;
  type: MediaType | null;
  category: string | null;
  page: string | null;
  link: string;
  fileName: string;
  fileSize: string;
  imageSrc: string;
};
