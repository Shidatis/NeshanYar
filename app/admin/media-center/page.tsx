import MediaCenter from "@/modules/admin/media/MediaCenter";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "رسانه",
  description: "رسانه‌های مرتبط با شرکت",
};

const MediaCenterPage = () => {
  return <MediaCenter />;
};

export default MediaCenterPage;
