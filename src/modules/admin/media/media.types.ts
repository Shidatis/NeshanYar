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
  thumbnailUrl?: string | null;
  durationSeconds?: number | null;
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

export type MediaFormValues = {
  title: string;
  displayPage: string | null;
  category: string | null;
  altText: string;
  key: string;
  url: string;
  originalName: string;
  mimeType: string;
  size: number | null;
};

/** POST /admin/media and PATCH /admin/media/:id */
export type MediaWriteBody = {
  title: string;
  displayPage: string;
  category: string;
  altText?: string | null;
  key: string;
  url: string;
  originalName?: string;
  mimeType?: string;
  size?: number;
};
