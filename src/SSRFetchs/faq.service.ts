import type { FaqCategoryId, FaqDisplayLocation } from "@/constants/faq";
import { GetApi } from "st/constants/api";
import { REVALIDATE_TIME } from "st/constants/constants";
import { serverFetch } from "st/lib/server-fetch";

export type PublicFaq = {
  id: string;
  question: string;
  answer: string;
  category: string | null;
};

type FaqFilters = {
  category?: FaqCategoryId;
  displayLocation?: FaqDisplayLocation;
};

type FaqResponse = {
  data: PublicFaq[] | { items: PublicFaq[] };
};

export const FaqService = {
  GetAll: async (filters: FaqFilters = {}): Promise<PublicFaq[]> => {
    const response = await serverFetch<FaqResponse>(
      GetApi.publicFaq.url,
      { cache: { revalidate: REVALIDATE_TIME } },
      filters,
    );
    const data = response?.data;
    return Array.isArray(data) ? data : (data?.items ?? []);
  },
};
