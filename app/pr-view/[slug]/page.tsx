import ForceLightTheme, {
  FORCE_LIGHT_SCRIPT,
} from "@/modules/public/ForceLightTheme";
import PrViewBody from "@/modules/public/pr-view/PrViewBody";
import PrViewTop from "@/modules/public/pr-view/PrViewTop";
import {
  unwrapPublicProforma,
  type PublicProformaResponse,
} from "@/modules/public/pr-view/prView.types";
import { notFound } from "next/navigation";
import { GetApi } from "st/constants/api";
import { serverFetch } from "st/lib/server-fetch";

const page = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;

  const response = await serverFetch<PublicProformaResponse | undefined>(
    GetApi.publicProforma.url(slug),
    { cache: "no-store" },
  );
  const proforma = unwrapPublicProforma(response);
  if (!proforma) notFound();

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: FORCE_LIGHT_SCRIPT }} />
      <ForceLightTheme />
      <div className="p-32x lg:px-128x lg:py-48x gap-32x flex flex-col">
        <PrViewTop workspaceName={proforma.workspaceName} />
        <PrViewBody proforma={proforma} />
      </div>
    </>
  );
};

export default page;
