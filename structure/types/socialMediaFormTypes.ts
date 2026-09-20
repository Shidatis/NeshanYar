export type SocialMediaFormItem = {
  id:number
  title: string;
  url: string;
  icon: string;
};

export const createEmptySocialMediaItem = (): SocialMediaFormItem => ({
  id: 0,
  title: "",
  url: "",
  icon: "",
});
