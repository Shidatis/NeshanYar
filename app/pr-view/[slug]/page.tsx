import PrViewBody from "@/modules/public/pr-view/PrViewBody";
import PrViewConfirmCard from "@/modules/public/pr-view/PrViewConfirmCard";
import PrViewTop from "@/modules/public/pr-view/PrViewTop";
import {
  unwrapPublicProforma,
  type PublicProformaResponse,
} from "@/modules/public/pr-view/prView.types";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GetApi } from "st/constants/api";
import { serverFetch } from "st/lib/server-fetch";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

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
      <div className="p-32x lg:px-128x lg:py-48x gap-32x flex flex-col">
        <PrViewTop workspaceName={proforma.workspaceName} />
        <div className="gap-32x flex flex-col print:block lg:grid lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
          <PrViewBody proforma={proforma} />
          <aside className="print:hidden lg:sticky lg:top-32x">
            <PrViewConfirmCard
              token={slug}
              status={proforma.status}
              finalToman={proforma.finalToman}
              workspacePhone={proforma.workspacePhone}
            />
          </aside>
        </div>
      </div>
    </>
  );
};

export default page;
