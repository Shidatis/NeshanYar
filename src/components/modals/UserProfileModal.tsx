"use client";

import { useState } from "react";
import type { Key } from "react-stately";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import ModalHeader from "./ModalHeader";
import { useForm } from "react-hook-form";
import RUnderlineTabs from "st/components/Tab/RUnderlineTabs";
import {
  applyAuthResponse,
  type AuthApiResponse,
  useUserStore,
} from "st/store/user";
import { useApiMutation } from "st/hooks/useApi";
import { SendApi } from "st/constants/api";
import AccountSecurity from "@/modules/dashboard/settings/account-security/AccountSecurity";
import AccountProfileTab from "@/modules/dashboard/profile/AccountProfileTab";

const PROFILE_TABS = ["account", "account-security"] as const;

type ProfileTab = (typeof PROFILE_TABS)[number];

const isProfileTab = (value: string): value is ProfileTab =>
  (PROFILE_TABS as readonly string[]).includes(value);

const UserProfileModal = ({ ref }: { ref: ModalRefType }) => {
  const { isOpen, setIsOpen } = useModalController({ ref });
  const user = useUserStore((state) => state.user);
  const [tab, setTab] = useState<ProfileTab>("account");

  const methods = useForm<{
    fullName?: string;
    phone?: string;
    mail?: string;
  }>({
    defaultValues: {
      fullName: user?.fullName,
      phone: user?.phone,
      mail: user?.email,
    },
  });

  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.avatarUrl);

  const [loadedAvatarUrl, setLoadedAvatarUrl] = useState<string | null>(null);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const avatarSrc =
    avatarUrl && avatarUrl !== failedAvatarUrl ? avatarUrl : null;
  const isAvatarLoading = Boolean(avatarSrc) && loadedAvatarUrl !== avatarSrc;

  const { mutate: updateUserProfile, isPending } =
    useApiMutation<AuthApiResponse>({
      url: SendApi.editProfile,
      method: "PATCH",
      onSuccess: (response) => {
        applyAuthResponse(response);
        handleOpenChange(false);
      },
    });

  const handleSubmit = (values: {
    fullName?: string;
    phone?: string;
    mail?: string;
  }) => {
    const payload = {
      fullName: values.fullName,
      phone: values.phone,
      email: values.mail,
      avatarUrl,
    };
    updateUserProfile(payload);
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) setTab("account");
  };

  const changeTab = (key: Key) => {
    const nextTab = String(key);
    if (!isProfileTab(nextTab)) return;
    setTab(nextTab);
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalName="user-profile"
      modalClassName="max-w-[960px]"
    >
      <ModalHeader
        title="پروفایل کاربری"
        description="اطلاعات حساب کاربری رو مدیریت و تنظیم کن"
        onOpenChange={handleOpenChange}
      />
      <RUnderlineTabs
        ariaLabel="بخش‌های پروفایل"
        value={tab}
        defaultValue="account"
        onSelectChange={changeTab}
        tabPanelClassName="pt-16x"
        items={[
          {
            id: "account",
            label: "اطلاعات حساب",
            render: (
              <AccountProfileTab
                methods={methods}
                onSubmit={handleSubmit}
                onOpenChange={handleOpenChange}
                isPending={isPending}
                enabled={isOpen && tab === "account"}
                avatarSrc={avatarSrc}
                isAvatarLoading={isAvatarLoading}
                onAvatarLoad={() =>
                  avatarSrc && setLoadedAvatarUrl(avatarSrc)
                }
                onAvatarError={() =>
                  avatarSrc && setFailedAvatarUrl(avatarSrc)
                }
                onAvatarSelect={(url) => setAvatarUrl(url)}
              />
            ),
          },
          {
            id: "account-security",
            label: "امنیت حساب",
            render: (
              <AccountSecurity enabled={isOpen && tab === "account-security"} />
            ),
          },
        ]}
      />
    </ResponsiveModal>
  );
};

export default UserProfileModal;
