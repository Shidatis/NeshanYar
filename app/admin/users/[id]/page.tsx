import UserDetails from "@/modules/admin/users/details/UserDetails";
import type { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { DefaultPageProps } from "st/types/elementTypes";

export const metadata: Metadata = {
  title: "جزئیات کاربر",
};

const UserPage = async ({ params }: DefaultPageProps<{ id: string }>) => {
  const { id } = await params;

  return (
    <ListContainer
      url={GetApi.adminUserDetail.url(id)}
      queryKey={GetApi.adminUserDetail.key(id)}
    >
      <UserDetails />
    </ListContainer>
  );
};

export default UserPage;
