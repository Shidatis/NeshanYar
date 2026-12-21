import type { MediaDisplayPageId } from "@/modules/admin/media/media.static";
import type {
  HelpMediaListItem,
  HelpMediaListResponse,
} from "@/modules/dashboard/help/help.types";
import { GetApi } from "st/constants/api";
import { REVALIDATE_TIME } from "st/constants/constants";
import { serverFetch } from "st/lib/server-fetch";

type GetVideosParams = {
  displayPage?: MediaDisplayPageId;
  limit?: number;
};

export const MediaService = {
  GetVideos: async ({
    displayPage,
    limit = 100,
  }: GetVideosParams = {}): Promise<HelpMediaListItem[]> => {
    const response = await serverFetch<HelpMediaListResponse>(
      GetApi.dashboardMedia.url,
      { cache: { revalidate: REVALIDATE_TIME } },
      {
        type: "video",
        displayPage,
        limit,
        page: 1,
      },
    );
    return response?.data?.items ?? [];
  },
};
