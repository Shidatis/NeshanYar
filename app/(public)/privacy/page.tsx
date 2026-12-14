import { publicMetadata } from "@/constants/publicSeo";
import PrivacyPage from "@/modules/public/privacy/PrivacyPage";

export const metadata = publicMetadata({
  title: "حریم خصوصی",
  description:
    "سیاست حریم خصوصی تابلویار؛ چه اطلاعاتی ممکن است نیاز داشته باشیم و چگونه می‌توانید درخواست‌های مرتبط با داده‌های خود را مطرح کنید.",
  path: "/privacy",
});

export default function Page() {
  return <PrivacyPage />;
}
