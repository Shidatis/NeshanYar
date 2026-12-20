"use client";

import CreateAdminUserModal from "@/modules/admin/users/actions/CreateAdminUserModal";
import ExportAdminUsersModal from "@/modules/admin/users/actions/ExportAdminUsersModal";
import AdminSubscriptionFilter from "@/modules/admin/users/AdminSubscriptionFilter";
import AdminSubscriptionTable from "@/modules/admin/users/AdminSubscriptionTable";
import { IconAdd, IconChatLine, IconDocuments, IconDownload } from "icons";
import { useState } from "react";
import type { Key } from "react-stately";
import Button from "st/components/Button";
import { ListContainer } from "st/components/ListContainer";
import RFilledTabs from "st/components/Tab/RFilledTabs";
import { GetApi } from "st/constants/api";
import { useModalRef } from "st/hooks/ModalRef";
import AdminUserFilter from "./AdminUserFilter";
import AdminUserKpis from "./AdminUserKpis";
import AdminUserTable from "./AdminUserTable";
import { useRouter } from "next/navigation";

const SUBSCRIPTION_URL_FILTER_KEYS = [
  "search",
  "planScope",
  "bucket",
  "planCode",
  "sort",
] as const;

const AdminUsers = () => {
  const router = useRouter();
  const createUserRef = useModalRef();
  const exportUsersRef = useModalRef();
  const [tab, setTab] = useState<Key>("users");

  const openCreateUser = () => createUserRef.current.open();

  return (
    <div className="gap-16x flex flex-col">
      <div className="p-16x shadow-bDefault2 md:hidden">
        <Button
          iconLeft={<IconAdd width={24} height={24} />}
          onPress={openCreateUser}
          className="w-full"
        >
          افزودن کاربر جدید
        </Button>
      </div>

      <div className="gap-16x px-16x flex flex-col">
        <div className="gap-16x flex flex-col flex-wrap justify-between sm:flex-row sm:items-center">
          <div className="gap-8x flex flex-col">
            <div className="gap-8x flex items-center">
              <IconDocuments />
              <span className="heading-b5">کاربران - اشتراک‌ها</span>
            </div>
            <p className="body-base">مشاهده و مدیریت کاربران تابلویار</p>
          </div>
          <div className="gap-8x flex w-full flex-col flex-wrap items-start sm:flex-row sm:items-center">
            <Button
              iconLeft={<IconDownload />}
              color="ghost"
              className="w-full shrink-0 sm:w-auto"
              onPress={() => exportUsersRef.current.open()}
            >
              دانلود لیست کاربران
            </Button>
            <Button
              iconLeft={<IconChatLine color="" />}
              variant="outlined"
              className="w-full shrink-0 sm:w-auto"
              onPress={() => router.push("/admin/sms-panel")}
            >
              ارسال پیامک گروهی
            </Button>
            <div className="hidden md:block">
              <Button
                iconLeft={<IconAdd />}
                onPress={openCreateUser}
                className="shrink-0"
              >
                افزودن کاربر جدید
              </Button>
            </div>
          </div>
        </div>

        <AdminUserKpis />

        <RFilledTabs
          ariaLabel="کاربران و اشتراک‌ها"
          value={tab}
          onSelectChange={setTab}
          className="gap-16x flex flex-col "
          tabListClassName="bg-surface-default rounded-8r gap-8x text-center! flex w-full flex-row p-8x sm:w-full"
          tabClassName="rounded-8r px-16x py-8x w-full justify-center text-center [&>span]:w-full [&>span]:items-center [&>span]:text-center"
          tabPanelClassName="gap-16x flex flex-col"
          items={[
            {
              id: "users",
              label: "کاربران",
              render: (
                <>
                  <AdminUserFilter />
                  <AdminUserTable />
                </>
              ),
            },
            {
              id: "subscriptions",
              label: "اشتراک‌ها",
              render: (
                <ListContainer
                  url={GetApi.adminSubscriptions.url}
                  queryKey={GetApi.adminSubscriptions.key}
                  urlFilterPrefix="s_"
                  urlFilterKeys={SUBSCRIPTION_URL_FILTER_KEYS}
                  enabled={tab === "subscriptions"}
                >
                  <AdminSubscriptionFilter />
                  <AdminSubscriptionTable />
                </ListContainer>
              ),
            },
          ]}
        />

        <CreateAdminUserModal ref={createUserRef} />
        <ExportAdminUsersModal ref={exportUsersRef} />
      </div>
    </div>
  );
};

export default AdminUsers;
