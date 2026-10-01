import Customers from "@/modules/dashboard/customers/Customers";
import { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";

export const metadata: Metadata = {
  title: "مشتریان",
};

const page = () => {
  return (
    <ListContainer url={GetApi.customers.url} queryKey={GetApi.customers.key}>
      <Customers />
    </ListContainer>
  );
};

export default page;
