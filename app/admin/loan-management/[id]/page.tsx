import LoanManagementDetail from "@/modules/admin/loans/details/LoanManagementDetail";
import type { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { DefaultPageProps } from "st/types/elementTypes";

export const metadata: Metadata = {
  title: "جزئیات پرونده وام",
};

const LoanManagementDetailPage = async ({
  params,
}: DefaultPageProps<{ id: string }>) => {
  const { id } = await params;

  return (
    <ListContainer
      url={GetApi.adminLoanDetail.url(id)}
      queryKey={GetApi.adminLoanDetail.key(id)}
    >
      <LoanManagementDetail />
    </ListContainer>
  );
};

export default LoanManagementDetailPage;
