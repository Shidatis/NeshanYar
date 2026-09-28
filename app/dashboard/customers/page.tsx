import Customers from "@/modules/dashboard/customers/Customers";
import { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";

export const metadata: Metadata = {
  title: "مشتریان",
};

const page = () => {
  return (
    <ListContainer url="" queryKey={["dsadas"]}>
      <Customers />
    </ListContainer>
  );
};

export default page;
