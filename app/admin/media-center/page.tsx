import MediaCenter from "@/modules/admin/media/MediaCenter";
import { MEDIA_URL_FILTER_KEYS } from "@/modules/admin/media/MediaFilters";
import { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";

export const metadata: Metadata = {
  title: "رسانه",
  description: "رسانه‌های مرتبط با شرکت",
};

const MediaCenterPage = () => {
  return (
    <ListContainer
      url={GetApi.media.url}
      queryKey={GetApi.media.key}
      urlFilterKeys={MEDIA_URL_FILTER_KEYS}
      defaultPageSize={6}
    >
      <MediaCenter />
    </ListContainer>
  );
};

export default MediaCenterPage;
