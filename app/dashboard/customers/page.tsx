import Customers from "@/modules/dashboard/customers/Customers";
import { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";

export const metadata: Metadata = {
  title: "مشتریان",
};

const URL_FILTER_KEYS = ["search"] as const;

const page = () => {
  return (
    <ListContainer
      url={GetApi.customers.url}
      queryKey={GetApi.customers.key}
      urlFilterPrefix="f_"
      urlFilterKeys={URL_FILTER_KEYS}
    >
      <Customers />
    </ListContainer>
  );
};

export default page;
