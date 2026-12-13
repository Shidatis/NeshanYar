export type HelpCategoryId =
  | "all"
  | "customers"
  | "sales"
  | "projects"
  | "invoices"
  | "followups"
  | "workspace";

export type HelpTutorial = {
  id: string;
  title: string;
  categoryId: string;
  categoryLabel: string;
  typeLabel: string;
  /** Empty until API provides duration. */
  duration: string;
  imageSrc: string;
  imageAlt: string;
};

export type HelpVideoPlayerPayload = {
  tutorialId: string;
  playlist: HelpTutorial[];
};

export type HelpMediaListItem = {
  id: string;
  title: string;
  type: string;
  typeLabel: string;
  displayPage: string;
  displayPageLabel: string;
  category: string;
  categoryLabel: string;
  altText?: string | Record<string, unknown> | null;
  key: string;
  url: string;
  originalName?: string;
  mimeType?: string;
  size?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type HelpMediaListResponse = {
  data?: {
    total?: number;
    page?: number;
    limit?: number;
    items?: HelpMediaListItem[];
  };
};
