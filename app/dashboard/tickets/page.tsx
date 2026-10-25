import Tickets from "@/modules/dashboard/tickets/Tickets";
import type { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";

export const metadata: Metadata = {
  title: "تیکت‌ها",
};

const page = () => {
  return (
    <ListContainer
      url={GetApi.tickets.url}
      queryKey={GetApi.tickets.key}
      defaultPageSize={10}
      defaultFilters={{ sort: "newest" }}
    >
      <Tickets />
    </ListContainer>
  );
};

export default page;
