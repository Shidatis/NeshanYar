"use client";

import Image from "next/image";
import { useState } from "react";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import ModalHeader from "./ModalHeader";
import ModalFooter from "./ModalFooter";
import RForm from "st/components/Form/RForm";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import FileUploadProvider from "st/components/Form/FileUpload/FileUploadProvider";
import RField from "st/components/Form/RField";
import TextInput from "st/components/Form/TextInput";
import { multiplyValidator } from "st/utils/utils";
import { validators } from "st/constants/validators";
import {
  applyAuthResponse,
  type AuthApiResponse,
  useUserStore,
} from "st/store/user";
import { useApiMutation } from "st/hooks/useApi";
import { SendApi } from "st/constants/api";

const FALLBACK_AVATAR = "/images/Avatar.png";

const UserProfileModal = ({ ref }: { ref: ModalRefType }) => {
  const { isOpen, setIsOpen } = useModalController({ ref });
  const user = useUserStore((state) => state.user);

  const methods = useForm({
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

  const { mutate: updateUserProfile } = useApiMutation<AuthApiResponse>({
    url: SendApi.editProfile,
    method: "PATCH",
    onSuccess: (response) => {
      applyAuthResponse(response);
      setIsOpen(false);
    },
  });

  const handleSubmit = (values) => {
    const payload = {
      fullName: values.fullName,
      phone: values.phone,
      email: values.mail,
      avatarUrl,
    };
    updateUserProfile(payload);
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalName="user-profile"
      modalClassName="max-w-[600px]"
    >
      <ModalHeader
        title="پروفایل کاربری"
        description="اطلاعات حساب کاربری رو مدیریت و تنظیم کن"
        onOpenChange={setIsOpen}
      />
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <div className="gap-2x flex flex-col">
          <h6 className="heading-b6">اطلاعات شخصی شما</h6>
          <p className="body-base text-font-neutral">
            این اطلاعات برای شناسایی شما در میز کار و موارد دیگر استفاده می‌شود.
          </p>
        </div>
        <div className="gap-16x flex items-center">
          <div className="rounded-8r bg-surface-default relative size-14 shrink-0 overflow-hidden">
            <Image
              key={avatarSrc ?? FALLBACK_AVATAR}
              src={avatarSrc ?? FALLBACK_AVATAR}
              alt="تصویر پروفایل"
              fill
              sizes="56px"
              unoptimized={Boolean(avatarSrc)}
              onLoad={() => avatarSrc && setLoadedAvatarUrl(avatarSrc)}
              onError={() => avatarSrc && setFailedAvatarUrl(avatarSrc)}
              className={`object-cover transition-opacity duration-300 ${isAvatarLoading ? "opacity-40" : "opacity-100"}`}
            />
          </div>
          <FileUploadProvider
            restType="profile"
            acceptedFileTypes={["image/png", "image/jpeg", "image/webp"]}
            onSelect={(url) => setAvatarUrl(url)}
          >
            {({ isUploading }) => (
              <Button
                color="ghost"
                className="w-full md:w-fit"
                isDisabled={isUploading}
              >
                تغییر تصویر
              </Button>
            )}
          </FileUploadProvider>
        </div>
        <div className="bg-border-default h-px w-full" />
        <div className="gap-16x grid grid-cols-1 sm:grid-cols-2">
          <RField
            name="fullName"
            label="نام و نام‌خانوادگی"
            Component={TextInput}
            validate={multiplyValidator([
              validators.required,
              validators.fullName,
            ])}
            placeholder="علی رضوی"
          />
          <RField
            name="phone"
            label="شماره تماس"
            Component={TextInput}
            number
            hasSeparator={false}
            validate={multiplyValidator([
              validators.required,
              validators.mobileNumber,
            ])}
            maxLength={11}
            placeholder="۰۹۱۱۲۳۴۵۶۷۸"
          />
          <RField
            name="mail"
            label="ایمیل"
            Component={TextInput}
            validate={validators.email}
            placeholder="Alirazavi@gmail.com"
            className="sm:col-span-2"
          />
        </div>
        <ModalFooter
          submitButtonText="ذخیره تغییرات"
          onOpenChange={setIsOpen}
        />
      </RForm>
    </ResponsiveModal>
  );
};

export default UserProfileModal;
