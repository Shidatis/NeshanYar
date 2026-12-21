import AdminUsers from "@/modules/admin/users/AdminUsers";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";

const URL_FILTER_KEYS = [
  "search",
  "accountStatus",
  "subscriptionBucket",
  "planCode",
  "sort",
] as const;

const page = () => {
  return (
    <ListContainer
      url={GetApi.adminUsers.url}
      queryKey={GetApi.adminUsers.key}
      urlFilterPrefix="f_"
      urlFilterKeys={URL_FILTER_KEYS}
    >
      <AdminUsers />
    </ListContainer>
  );
};

export default page;
