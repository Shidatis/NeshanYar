"use client";

import AccountingUserFilters from "./AccountingUserFilters";
import AccountingUserKpis from "./AccountingUserKpis";
import AccountingUserTable from "./AccountingUserTable";
import { IconUsersGroupRounded } from "icons";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useUserStore } from "st/store/user";

export default function AccountingUsers() {
  const workspaceId = useUserStore((s) => s.user?.activeWorkspace?.id) ?? "";

  return (
    <ListContainer
      key={workspaceId || "no-workspace"}
      url={GetApi.workspaceMembers.url(workspaceId)}
      queryKey={GetApi.workspaceMembers.key(workspaceId)}
      enabled={Boolean(workspaceId)}
      params={{ joined: true }}
      hasPagination={false}
    >
      <div className="gap-16x p-16x text-font-default grid min-w-0 md:p-0">
        <header className="gap-8x flex flex-col">
          <h1 className="heading-b5 gap-8x flex items-center">
            <IconUsersGroupRounded aria-hidden="true" />
            {AllTab.accountingUsers.label}
          </h1>
          <p className="body-base">
            افرادی که به تابلویار دسترسی دارند را مدیریت کنید و نقش و سطح دسترسی
            هر کاربر را مشخص کنید.
          </p>
        </header>
        <AccountingUserKpis />
        <AccountingUserFilters />
        <AccountingUserTable />
      </div>
    </ListContainer>
  );
}
