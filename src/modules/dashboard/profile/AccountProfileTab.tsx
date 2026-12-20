"use client";

import { IconMapPoint, IconUpload, IconUser } from "icons";
import Image from "next/image";
import type { UseFormReturn } from "react-hook-form";
import Button from "st/components/Button";
import FileUploadProvider from "st/components/Form/FileUpload/FileUploadProvider";
import RField from "st/components/Form/RField";
import TextInput from "st/components/Form/TextInput";
import RForm from "st/components/Form/RForm";
import { GetApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiQuery } from "st/hooks/useApi";
import { multiplyValidator } from "st/utils/utils";
import { useUserStore } from "st/store/user";
import ModalFooter from "@/components/modals/ModalFooter";
import { getRemainingPlanDays } from "@/modules/dashboard/subscription/SubscriptionBanner";
import type { CurrentSubscriptionResponse } from "@/modules/dashboard/subscription/subscription.types";
import { getRoleLabel } from "@/modules/dashboard/workspace/workspace.types";
import "./accountProfileTab.css";

const FALLBACK_AVATAR = "/images/Avatar.png";

type ProfileFormValues = {
  fullName?: string;
  phone?: string;
  mail?: string;
};

type Props = {
  methods: UseFormReturn<ProfileFormValues>;
  onSubmit: (values: ProfileFormValues) => void;
  onOpenChange: (open: boolean) => void;
  isPending?: boolean;
  enabled?: boolean;
  avatarSrc: string | null;
  isAvatarLoading: boolean;
  onAvatarLoad: () => void;
  onAvatarError: () => void;
  onAvatarSelect: (url: string) => void;
};

const DisabledField = ({
  id,
  label,
  placeholder,
}: {
  id: string;
  label: string;
  placeholder: string;
}) => (
  <TextInput
    id={id}
    label={label}
    placeholder={placeholder}
    value=""
    onChange={() => undefined}
    isDisabled
  />
);

const AccountProfileTab = ({
  methods,
  onSubmit,
  onOpenChange,
  isPending,
  enabled = true,
  avatarSrc,
  isAvatarLoading,
  onAvatarLoad,
  onAvatarError,
  onAvatarSelect,
}: Props) => {
  const user = useUserStore((state) => state.user);
  const role = user?.activeWorkspace?.role
    ? getRoleLabel(user.activeWorkspace.role)
    : null;
  const emailMissing = !user?.email?.trim();

  const pendingItems = [
    { id: "jobTitle", label: "عنوان شغلی", pending: true },
    { id: "email", label: "ایمیل", pending: emailMissing },
    { id: "license", label: "مدرک شغلی", pending: true },
  ];
  const pendingCount = pendingItems.filter((item) => item.pending).length;
  const completedCount = pendingItems.length - pendingCount;
  const progressValue = Math.round(
    (completedCount / pendingItems.length) * 100,
  );

  const { data: subscriptionData } = useApiQuery<CurrentSubscriptionResponse>({
    url: GetApi.subscriptionCurrent.url,
    queryKey: GetApi.subscriptionCurrent.key,
    queryOptions: { enabled },
    hasToast: false,
  });
  const subscription = subscriptionData?.data;
  const planTitle = subscription?.planTitle?.trim() || "—";
  const daysLeft = subscription?.endsAt
    ? getRemainingPlanDays(subscription.endsAt)
    : null;

  const focusField = (id: string) => {
    const named = document.querySelector<HTMLElement>(
      `input[name="${id}"], #${id}`,
    );
    named?.focus();
  };

  return (
    <RForm
      methods={methods}
      onSubmit={onSubmit}
      className="gap-16x flex flex-col"
    >
      <div className="gap-16x grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(240px,280px)]">
        <div className="gap-16x flex min-w-0 flex-col">
          <section className="border-border-subtle rounded-12r p-16x gap-16x flex flex-col border">
            <div className="gap-8x flex items-center">
              <IconUser className="text-font-neutral" width={20} height={20} />
              <h6 className="heading-b6">اطلاعات شخصی</h6>
            </div>
            <div className="gap-16x flex items-center justify-between">
              <div className="gap-12x flex min-w-0 items-center">
                <div className="rounded-8r bg-surface-default relative size-14 shrink-0 overflow-hidden">
                  <Image
                    key={avatarSrc ?? FALLBACK_AVATAR}
                    src={avatarSrc ?? FALLBACK_AVATAR}
                    alt="تصویر پروفایل"
                    fill
                    sizes="56px"
                    unoptimized={Boolean(avatarSrc)}
                    onLoad={onAvatarLoad}
                    onError={onAvatarError}
                    className={`object-cover transition-opacity duration-300 ${isAvatarLoading ? "opacity-40" : "opacity-100"}`}
                  />
                </div>
                <div className="gap-4x flex min-w-0 flex-col">
                  <p className="heading-6 truncate">{user?.fullName || "—"}</p>
                  {role ? (
                    <p className="body-base text-font-neutral truncate">{role}</p>
                  ) : null}
                </div>
              </div>
              <FileUploadProvider
                restType="profile"
                acceptedFileTypes={["image/png", "image/jpeg", "image/webp"]}
                onSelect={onAvatarSelect}
              >
                {({ isUploading }) => (
                  <Button
                    color="ghost"
                    className="w-fit shrink-0"
                    isDisabled={isUploading}
                  >
                    تغییر تصویر
                  </Button>
                )}
              </FileUploadProvider>
            </div>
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
                placeholder="09112345678"
              />
              <RField
                name="mail"
                label="ایمیل"
                Component={TextInput}
                validate={validators.email}
                placeholder="ایمیل خود را وارد کنید"
              />
              <DisabledField
                id="jobTitle"
                label="عنوان شغلی"
                placeholder="مدیر کارگاه"
              />
            </div>
          </section>

          <section className="border-border-subtle rounded-12r p-16x gap-16x flex flex-col border">
            <div className="gap-8x flex items-center">
              <IconMapPoint
                className="text-font-neutral"
                width={20}
                height={20}
              />
              <h6 className="heading-b6">نشانی محل کار</h6>
            </div>
            <DisabledField
              id="address"
              label="آدرس"
              placeholder="آدرس محل کار"
            />
            <div className="gap-16x grid grid-cols-1 sm:grid-cols-2">
              <DisabledField id="province" label="استان" placeholder="استان" />
              <DisabledField id="city" label="شهر" placeholder="شهر" />
            </div>
          </section>
        </div>

        <div className="gap-16x flex min-w-0 flex-col">
          <section className="bg-surface-brandSubtle rounded-12r p-16x gap-16x flex flex-col">
            <div className="gap-12x flex items-center justify-between">
              <div className="gap-4x flex flex-col">
                <p className="heading-6">
                  {completedCount} از {pendingItems.length} مورد
                </p>
                <p className="body-base text-font-neutral">
                  {pendingCount} مورد در انتظار تکمیل
                </p>
              </div>
              <div className="profile-progress-ring-wrapper">
                <progress
                  className="profile-progress-ring"
                  value={progressValue}
                  max={100}
                  aria-label="پیشرفت تکمیل پروفایل"
                  style={{ ["--profile-progress" as string]: progressValue }}
                />
                <span
                  className="profile-progress-ring-content heading-6"
                  aria-hidden="true"
                >
                  {progressValue}%
                </span>
              </div>
            </div>
            <ul className="gap-8x flex flex-col">
              {pendingItems.map((item) => (
                <li
                  key={item.id}
                  className="gap-8x flex items-center justify-between"
                >
                  <span className="body-base">{item.label}</span>
                  {item.pending ? (
                    <button
                      type="button"
                      className="body-base text-font-brand"
                      onClick={() =>
                        focusField(
                          item.id === "email" ? "mail" : item.id,
                        )
                      }
                    >
                      تکمیل کنید
                    </button>
                  ) : (
                    <span className="body-base text-font-success">تکمیل شده</span>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className="border-border-subtle rounded-12r p-16x gap-16x flex flex-col border">
            <h6 className="heading-b6">مدرک شغلی</h6>
            <p className="body-base text-font-neutral">
              3 بار بدون مدرک قیمت بگیرید. از بار چهارم، بارگذاری مدرک شغلی لازم
              است.
            </p>
            <div className="gap-8x flex items-center justify-between">
              <p className="body-base">قیمت‌گیری بدون مدرک</p>
              <p className="body-base text-font-neutral">—</p>
            </div>
            <progress
              className="profile-license-progress"
              max={3}
              value={0}
              aria-label="قیمت‌گیری بدون مدرک"
            />
            <div
              id="license"
              className="border-border-brandSubtle bg-surface-brandSubtle rounded-8r gap-8x p-16x flex min-h-[120px] w-full flex-col items-center justify-center border border-dashed text-center opacity-50"
              aria-disabled="true"
            >
              <IconUpload className="text-font-brand" width={24} height={24} />
              <p className="body-base text-font-brand">بارگذاری مدرک شغلی</p>
              <p className="caption-md text-font-neutral">
                فایل مورد نظر را بکشید یا آپلود کنید
              </p>
              <p className="caption-md text-font-neutral">
                PNG یا JPG تا ۵ مگابایت
              </p>
            </div>
          </section>
        </div>
      </div>

      <section className="bg-surface-accentSubtle rounded-12r p-16x gap-12x flex flex-col">
        <div className="gap-4x flex flex-col">
          <h6 className="heading-b6">اطلاعات اشتراک</h6>
          <p className="body-base text-font-neutral">
            اطلاعات مربوط به اشتراک را مشاهده کنید.
          </p>
        </div>
        <div className="gap-8x flex items-center justify-between">
          <p className="body-base text-font-neutral">اشتراک شما</p>
          <p className="heading-6">{planTitle}</p>
        </div>
        <div className="gap-8x flex items-center justify-between">
          <p className="body-base text-font-neutral">زمان باقی مانده تا پایان</p>
          <p className="heading-6 text-font-accent">
            {daysLeft == null ? "—" : `${daysLeft} روز`}
          </p>
        </div>
      </section>

      <ModalFooter
        submitButtonText="ذخیره تغییرات"
        cancelButtonText="بستن"
        onOpenChange={onOpenChange}
        isPending={isPending}
      />
    </RForm>
  );
};

export default AccountProfileTab;
