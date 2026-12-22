"use client";

import { IconMapPoint, IconUpload, IconUser } from "icons";
import Image from "next/image";
import { Pressable } from "react-aria-components";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { useEffect, useRef } from "react";
import Button from "st/components/Button";
import Combobox, { type ComboOption } from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import FileUploadProvider from "st/components/Form/FileUpload/FileUploadProvider";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import Spinner from "st/components/Spinner";
import { GetApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiQuery } from "st/hooks/useApi";
import { cn, multiplyValidator } from "st/utils/utils";
import { useUserStore } from "st/store/user";
import ModalFooter from "@/components/modals/ModalFooter";
import { SIGNUP_JOBS } from "@/modules/auth/signUp/SignUpForm";
import {
  formatSubscriptionPlanTitle,
  getRemainingPlanDays,
} from "@/modules/dashboard/subscription/SubscriptionBanner";
import type { CurrentSubscriptionResponse } from "@/modules/dashboard/subscription/subscription.types";
import { getRoleLabel } from "@/modules/dashboard/workspace/workspace.types";
import "./accountProfileTab.css";

const FALLBACK_AVATAR = "/images/Avatar.png";

export type ProfileFormValues = {
  fullName?: string;
  phone?: string;
  mail?: string;
  job?: ComboOption | null;
  address?: string;
  province?: ComboOption | null;
  city?: ComboOption | null;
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
  documentUrl: string | null;
  onDocumentSelect: (url: string) => void;
  onDocumentRemove: () => void;
  highlightLicense?: boolean;
};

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
  documentUrl,
  onDocumentSelect,
  onDocumentRemove,
  highlightLicense = false,
}: Props) => {
  const licenseSectionRef = useRef<HTMLElement>(null);
  const user = useUserStore((state) => state.user);
  const role = user?.activeWorkspace?.role
    ? getRoleLabel(user.activeWorkspace.role)
    : null;

  const [watchedEmail, watchedJob, province] = useWatch({
    control: methods.control,
    name: ["mail", "job", "province"],
  });
  const provinceId = province?.id;

  const pendingItems = [
    { id: "job", label: "عنوان شغلی", pending: !watchedJob?.id },
    { id: "mail", label: "ایمیل", pending: !watchedEmail?.trim() },
    { id: "license", label: "مدرک شغلی", pending: !documentUrl },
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
  const planTitle = formatSubscriptionPlanTitle(subscription) || "—";
  const daysLeft = subscription?.endsAt
    ? getRemainingPlanDays(subscription.endsAt)
    : null;

  const focusField = (id: string) => {
    const named = document.querySelector<HTMLElement>(
      `input[name="${id}"], #${id}`,
    );
    named?.focus();
  };

  useEffect(() => {
    if (!highlightLicense || !enabled) return;
    licenseSectionRef.current?.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }, [enabled, highlightLicense]);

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
                  {watchedJob?.label || role ? (
                    <p className="body-base text-font-neutral truncate">
                      {watchedJob?.label || role}
                    </p>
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
              <RField
                name="job"
                label="عنوان شغلی"
                Component={Combobox}
                items={SIGNUP_JOBS}
                portal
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
            <RField
              name="address"
              label="آدرس"
              Component={TextInput}
              placeholder="آدرس محل کار"
            />
            <div className="gap-16x grid grid-cols-1 sm:grid-cols-2">
              <ComboboxData
                url={GetApi.provinces.url}
                queryKey={GetApi.provinces.key}
                datakey="data"
              >
                <RField
                  name="province"
                  label="استان"
                  Component={Combobox}
                  canSearch
                  portal
                  onChange={() => methods.setValue("city", null)}
                />
              </ComboboxData>
              <ComboboxData
                url={GetApi.cities.url}
                queryKey={GetApi.cities.key}
                datakey="data"
                params={{ provinceId }}
              >
                <RField
                  name="city"
                  label="شهر"
                  Component={Combobox}
                  canSearch
                  portal
                  isDisabled={!provinceId}
                />
              </ComboboxData>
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
                      onClick={() => focusField(item.id)}
                    >
                      تکمیل کنید
                    </button>
                  ) : (
                    <span className="body-base text-font-success">
                      تکمیل شده
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section
            ref={licenseSectionRef}
            className={cn(
              "rounded-12r p-16x gap-16x flex flex-col border",
              highlightLicense ? "border-border-error" : "border-border-subtle",
            )}
          >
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
            <FileUploadProvider
              restType="profile"
              slug="/upload/file"
              useDropZone
              acceptedFileTypes={["image/png", "image/jpeg", "application/pdf"]}
              onSelect={onDocumentSelect}
            >
              {({ isUploading }) => (
                <Pressable isDisabled={isUploading}>
                  <div
                    id="license"
                    tabIndex={0}
                    className="border-border-brandSubtle bg-surface-brandSubtle rounded-8r gap-8x p-16x focus-visible:ring-primary-500 flex min-h-[120px] w-full cursor-pointer flex-col items-center justify-center border border-dashed text-center outline-none focus-visible:ring-2"
                  >
                    {isUploading ? (
                      <>
                        <Spinner className="h-6 w-6" />
                        <span className="body-base text-font-brand">
                          در حال بارگذاری فایل…
                        </span>
                      </>
                    ) : (
                      <>
                        <IconUpload
                          className="text-font-brand"
                          width={24}
                          height={24}
                        />
                        <p className="body-base text-font-brand">
                          {documentUrl
                            ? "تغییر مدرک شغلی"
                            : "بارگذاری مدرک شغلی"}
                        </p>
                        <p className="caption-md text-font-neutral">
                          فایل مورد نظر را بکشید یا آپلود کنید
                        </p>
                        <p className="caption-md text-font-neutral">
                          PDF، JPG یا PNG تا 5 مگابایت
                        </p>
                      </>
                    )}
                  </div>
                </Pressable>
              )}
            </FileUploadProvider>
            {documentUrl ? (
              <div className="gap-8x flex items-center justify-between">
                <a
                  href={documentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="body-base text-font-brand truncate underline"
                >
                  مشاهده مدرک بارگذاری‌شده
                </a>
                <Button
                  type="button"
                  color="ghost"
                  size="sm"
                  onPress={onDocumentRemove}
                >
                  حذف
                </Button>
              </div>
            ) : null}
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
          <p className="body-base text-font-neutral">
            زمان باقی مانده تا پایان
          </p>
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
