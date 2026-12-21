"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { IconPhone } from "icons";
import { useEffect, useState } from "react";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import Checkbox from "st/components/Form/Checkbox";
import LoadingSpinner from "st/components/LoadingSpinner";
import { ResponsiveModal } from "st/components/Modal";
import {
  Column,
  MobileCardConfig,
  TableResponsiveOffline,
} from "st/components/Table";
import { GetApi, SendApi } from "st/constants/api";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { toJalali } from "st/utils/utils";
import {
  getProactiveUrgencyMeta,
  type ProactiveErrorAffectedUser,
  type ProactiveErrorDetailResponse,
} from "./proactiveSupport.types";

const callCustomer = (phone?: string) => {
  if (!phone) return;
  window.location.assign(`tel:${phone}`);
};

const formatUserWorkspace = (userName?: string, workspaceName?: string) => {
  const user = userName?.trim() || "—";
  const workspace = workspaceName?.trim() || "—";
  return `${user} / ${workspace}`;
};

const ProactiveErrorDetailModal = ({ ref }: { ref: ModalRefType }) => {
  const { isOpen, setIsOpen, payload: errorId } = useModalController<string>({
    ref,
  });
  const [dismissed, setDismissed] = useState(false);

  const { data, isLoading, isError, refetch, isSuccess } =
    useApiQuery<ProactiveErrorDetailResponse>({
      url: GetApi.adminProactiveSupportErrorDetail.url(errorId ?? ""),
      queryKey: GetApi.adminProactiveSupportErrorDetail.key(errorId ?? ""),
      queryOptions: { enabled: isOpen && !!errorId },
      hasToast: false,
    });

  const detail = data?.data;
  const urgency = detail ? getProactiveUrgencyMeta(detail.urgent) : null;

  const { mutate: dismissError, isPending } = useApiMutation<unknown, undefined>(
    {
      url: "",
      method: "POST",
      successMessage: "خطا برطرف شد",
      invalidateQueries: errorId
        ? [
            GetApi.adminProactiveSupportErrors.key,
            GetApi.adminProactiveSupportErrorDetail.key(errorId),
            GetApi.adminProactiveSupportDashboard.key,
          ]
        : [
            GetApi.adminProactiveSupportErrors.key,
            GetApi.adminProactiveSupportDashboard.key,
          ],
      onSuccess: () => setIsOpen(false),
    },
  );

  useEffect(() => {
    if (isOpen && isSuccess && detail) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDismissed(detail.dismissed);
    }
  }, [isOpen, isSuccess, detail?.dismissed, detail]);

  const handleOpenChange = (open: boolean) => {
    if (!isPending) setIsOpen(open);
  };

  const handleSave = () => {
    if (!errorId || !detail) return;
    if (!dismissed || detail.dismissed) {
      setIsOpen(false);
      return;
    }
    dismissError(undefined, SendApi.adminProactiveSupportErrorDismiss(errorId));
  };

  const lastOccurredLabel = detail?.lastOccurredAt
    ? toJalali(detail.lastOccurredAt, true)
    : "—";

  const userColumns: Column<ProactiveErrorAffectedUser>[] = [
    {
      field: "userName",
      title: "کاربر / میزکار",
      render: ({ rowData }) => (
        <span className="body-base text-font-default truncate">
          {formatUserWorkspace(rowData.userName, rowData.workspaceName)}
        </span>
      ),
    },
    {
      field: "lastMessage",
      title: "آخرین پیام",
      hasTruncate: true,
    },
    {
      field: "lastOccurredAt",
      title: "آخرین رخداد",
      hasDateFormatter: true,
      hasTime: true,
    },
    {
      field: "ac",
      title: "عملیات",
      width: 88,
      render: ({ rowData }) => (
        <Button
          color="ghost"
          variant="outlined"
          iconOnly
          aria-label="تماس با مشتری"
          isDisabled={!rowData.userPhone}
          onPress={() => callCustomer(rowData.userPhone)}
          icon={<IconPhone color="" width={20} height={20} />}
        />
      ),
    },
  ];

  const userMobile: MobileCardConfig<ProactiveErrorAffectedUser> = {
    title: {
      field: "userName",
      render: ({ rowData }) =>
        formatUserWorkspace(rowData.userName, rowData.workspaceName),
    },
    summary: [
      {
        field: "lastMessage",
        label: "آخرین پیام",
        render: ({ value }) => (value ? String(value) : "—"),
        cols: 2,
      },
      {
        field: "lastOccurredAt",
        label: "آخرین رخداد",
        hasDateFormatter: true,
        hasTime: true,
      },
    ],
    footer: ({ rowData }) => (
      <Button
        color="ghost"
        variant="outlined"
        isDisabled={!rowData.userPhone}
        onPress={() => callCustomer(rowData.userPhone)}
        iconLeft={<IconPhone width={20} height={20} />}
      >
        تماس با مشتری
      </Button>
    ),
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalName="proactive-support-error-detail"
      desktopModalClassName="w-full max-w-[800px]"
    >
      <form
        className="gap-24x flex flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          handleSave();
        }}
      >
        <ModalHeader
          title={
            detail
              ? `کاربران درگیر خطا ( ${detail.title} )`
              : "کاربران درگیر خطا"
          }
          description={detail?.code}
          onOpenChange={handleOpenChange}
        />

        {!isOpen ? null : isLoading ? (
          <LoadingSpinner />
        ) : isError || !detail ? (
          <div className="gap-8x flex flex-col">
            <p role="alert" className="body-base text-font-error">
              دریافت جزئیات خطا با خطا مواجه شد.
            </p>
            <Button onPress={() => refetch()}>تلاش دوباره</Button>
          </div>
        ) : (
          <>
            <div className="bg-surface-default p-16x gap-8x flex flex-col rounded-12r">
              {urgency ? (
                <Badge color={urgency.color} variant="outlined">
                  {urgency.label}
                </Badge>
              ) : null}
              <span className="body-base text-font-default">
                تعداد رخداد: {String(detail.occurrenceCount)} رخداد
              </span>
              <span className="body-base text-font-default">
                آخرین رخداد: {lastOccurredLabel}
              </span>
            </div>

            <div className="gap-12x flex flex-col">
              <h3 className="heading-6 text-font-default">کاربران درگیر</h3>
              {detail.users.length === 0 ? (
                <p className="body-base text-font-neutral">
                  کاربری برای این خطا ثبت نشده است.
                </p>
              ) : (
                <TableResponsiveOffline
                  data={detail.users}
                  columns={userColumns}
                  mobile={userMobile}
                  rowKey={(row) => `${row.userId}:${row.workspaceId}`}
                  hasPagination={false}
                />
              )}
            </div>

            <div className="gap-8x flex flex-col p-8x rounded-8r bg-surface-default">
              <Checkbox
                label="خطا برطرف شد"
                value={dismissed}
                onChange={setDismissed}
                size="md"
              />
              <p className="body-base text-font-accent">
                در صورت انتخاب این گزینه این خطا دیگر در لیست خطاهای شما قابل
                مشاهده و پیگیری نخواهد بود
              </p>
            </div>
          </>
        )}

        <ModalFooter
          onOpenChange={handleOpenChange}
          submitButtonText="ذخیره تغییرات"
          cancelButtonText="بستن"
          isPending={isPending}
          actionsEnd
        />
      </form>
    </ResponsiveModal>
  );
};

export default ProactiveErrorDetailModal;
