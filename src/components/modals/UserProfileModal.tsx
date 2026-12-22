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
import AccountProfileTab, {
  type ProfileFormValues,
} from "@/modules/dashboard/profile/AccountProfileTab";
import { SIGNUP_JOBS } from "@/modules/auth/signUp/SignUpForm";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";

const PROFILE_TABS = ["account", "account-security"] as const;

type ProfileTab = (typeof PROFILE_TABS)[number];

const isProfileTab = (value: string): value is ProfileTab =>
  (PROFILE_TABS as readonly string[]).includes(value);

const toCombo = (
  id: string | number | null | undefined,
  label: string | null | undefined,
): ComboOption | null =>
  id != null && id !== "" && label ? { id, label } : null;

const toFormValues = (
  user: ReturnType<typeof useUserStore.getState>["user"],
): ProfileFormValues => ({
  fullName: user?.fullName ?? "",
  phone: user?.phone ?? "",
  mail: user?.email ?? "",
  job: user?.job
    ? (SIGNUP_JOBS.find((item) => item.id === user.job) ?? {
        id: user.job,
        label: user.job,
      })
    : null,
  address: user?.address ?? "",
  province: toCombo(user?.provinceId, user?.provinceName),
  city: toCombo(user?.cityId, user?.cityName),
});

export type UserProfileModalPayload = {
  highlightLicense?: boolean;
};

const UserProfileModal = ({ ref }: { ref: ModalRefType }) => {
  const user = useUserStore((state) => state.user);
  const [tab, setTab] = useState<ProfileTab>("account");

  const methods = useForm<ProfileFormValues>({
    defaultValues: toFormValues(user),
  });

  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    user?.avatarUrl ?? null,
  );
  const [documentUrl, setDocumentUrl] = useState<string | null>(
    user?.documentUrl ?? null,
  );

  const [loadedAvatarUrl, setLoadedAvatarUrl] = useState<string | null>(null);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);

  const { isOpen, setIsOpen, payload } =
    useModalController<UserProfileModalPayload>({
      ref,
      onOpen: () => {
        const current = useUserStore.getState().user;
        methods.reset(toFormValues(current));
        setAvatarUrl(current?.avatarUrl ?? null);
        setDocumentUrl(current?.documentUrl ?? null);
      },
    });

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

  const handleSubmit = (values: ProfileFormValues) => {
    const body = {
      fullName: values.fullName,
      phone: values.phone,
      email: values.mail,
      avatarUrl: avatarUrl || undefined,
      provinceId:
        values.province?.id != null && values.province.id !== ""
          ? Number(values.province.id)
          : undefined,
      cityId:
        values.city?.id != null && values.city.id !== ""
          ? Number(values.city.id)
          : undefined,
      address: values.address?.trim() || undefined,
      documentUrl: documentUrl || undefined,
      job: values.job?.id != null ? String(values.job.id) : undefined,
    };
    updateUserProfile(body);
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
                documentUrl={documentUrl}
                onDocumentSelect={(url) => setDocumentUrl(url)}
                onDocumentRemove={() => setDocumentUrl(null)}
                highlightLicense={Boolean(payload?.highlightLicense)}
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
