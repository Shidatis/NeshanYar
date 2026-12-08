import ManualPaymentsTab from "@/modules/admin/users/details/tabs/ManualPaymentsTab";
import NotesTab from "@/modules/admin/users/details/tabs/NotesTab";
import PaymentHistoryTab from "@/modules/admin/users/details/tabs/PaymentHistoryTab";
import { ListContainer } from "st/components/ListContainer";
import RUnderlineTabs from "st/components/Tab/RUnderlineTabs";
import { GetApi } from "st/constants/api";

type Props = {
  userId: string;
  workspaceId: string;
};

const UserDetailsTabs = ({ userId, workspaceId }: Props) => {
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
              key={`${userId}-${workspaceId}`}
              url={GetApi.adminUserWorkspaceTransactions.url(
                userId,
                workspaceId,
              )}
              queryKey={GetApi.adminUserWorkspaceTransactions.key(
                userId,
                workspaceId,
              )}
            >
              <PaymentHistoryTab />
            </ListContainer>
          ),
        },
        {
          id: "manual-payments",
          label: "پرداخت‌های دستی",
          render: (
            <ListContainer
              key={`manual-${userId}-${workspaceId}`}
              url={GetApi.adminUserWorkspaceManualPayments.url(
                userId,
                workspaceId,
              )}
              queryKey={GetApi.adminUserWorkspaceManualPayments.key(
                userId,
                workspaceId,
              )}
              enabled={false}
              initialData={{ data: { items: [], total: 0 } }}
            >
              <ManualPaymentsTab />
            </ListContainer>
          ),
        },
        {
          id: "notes",
          label: "یادداشت‌ها",
          render: (
            <ListContainer
              url={GetApi.adminUserNotes.url(userId)}
              queryKey={GetApi.adminUserNotes.key(userId)}
            >
              <NotesTab />
            </ListContainer>
          ),
        },
      ]}
    />
  );
};

export default UserDetailsTabs;
