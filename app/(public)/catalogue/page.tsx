import Catalogue from "@/modules/public/catalogue/Catalogue";
import { publicMetadata } from "@/constants/publicSeo";

export const metadata = publicMetadata({
  title: "کاتالوگ تابلویار",
  description:
    "کاتالوگ دیجیتال معرفی امکانات تابلویار را ورق بزنید یا دانلود کنید.",
  path: "/catalogue",
});

export default function Page() {
  return <Catalogue />;
}
