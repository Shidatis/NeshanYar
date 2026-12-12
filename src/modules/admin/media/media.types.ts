export type MediaType = "video" | "image" | "document";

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
