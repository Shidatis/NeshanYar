import ManualPaymentsTab from "@/modules/admin/users/details/tabs/ManualPaymentsTab";
import NotesTab from "@/modules/admin/users/details/tabs/NotesTab";
import PaymentHistoryTab from "@/modules/admin/users/details/tabs/PaymentHistoryTab";
import type { AdminUserWorkspaceTransaction } from "@/modules/admin/users/details/userDetails.types";
import { ListContainer } from "st/components/ListContainer";
import RUnderlineTabs from "st/components/Tab/RUnderlineTabs";
import { GetApi } from "st/constants/api";

type Props = {
  transactions?: AdminUserWorkspaceTransaction[];
  isTransactionsLoading?: boolean;
  userId: string;
  workspaceId: string;
};

const UserDetailsTabs = ({
  transactions,
  isTransactionsLoading,
  userId,
  workspaceId,
}: Props) => {
  return (
    <RUnderlineTabs
      ariaLabel="بخش‌های جزئیات کاربر"
      defaultValue="payment-history"
      tabPanelClassName="pt-16x"
      items={[
        {
          id: "payment-history",
          label: "تاریخچه پرداخت‌های مشتری",
          render: (
            <ListContainer
              url={GetApi.adminUserWorkspaceTransactions.url(
                userId,
                workspaceId,
              )}
              queryKey={GetApi.adminUserWorkspaceTransactions.key(
                userId,
                workspaceId,
              )}
            >
              <PaymentHistoryTab
              // items={transactions}
              // isLoading={isTransactionsLoading}
              />
            </ListContainer>
          ),
        },
        {
          id: "manual-payments",
          label: "پرداخت‌های دستی",
          render: <ManualPaymentsTab />,
        },
        {
          id: "notes",
          label: "یادداشت‌ها",
          render: <NotesTab />,
        },
      ]}
    />
  );
};

export default UserDetailsTabs;
