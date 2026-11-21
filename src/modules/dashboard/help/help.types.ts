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
  categoryId: Exclude<HelpCategoryId, "all">;
  categoryLabel: string;
  typeLabel: string;
  duration: string;
  imageSrc: string;
  imageAlt: string;
};

export type HelpVideoPlayerPayload = {
  tutorialId: string;
  playlist: HelpTutorial[];
};
