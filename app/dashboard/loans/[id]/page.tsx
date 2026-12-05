import LoanResult from "@/modules/dashboard/loans/details/LoanResult";
import type { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { DefaultPageProps } from "st/types/elementTypes";

export const metadata: Metadata = {
  title: "نتیجه درخواست وام",
};

const LoanResultPage = async ({
  params,
}: DefaultPageProps<{ id: string }>) => {
  const { id } = await params;

  return (
    <ListContainer
      url={GetApi.loanDetail.url(id)}
      queryKey={GetApi.loanDetail.key(id)}
    >
      <LoanResult />
    </ListContainer>
  );
};

export default LoanResultPage;
