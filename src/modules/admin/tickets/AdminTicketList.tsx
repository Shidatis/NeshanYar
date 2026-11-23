"use client";
import TableMenuAction from "@/components/TableMenuAction";
import {
  TICKET_CATEGORY_LABEL,
  TICKET_PRIORITY_META,
  TICKET_STATUS_META,
} from "@/modules/dashboard/tickets/ticket.types";
import { IconForbiddenCircle } from "icons";
import { useRouter } from "next/navigation";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { ConfirmationModal } from "st/components/Modal";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { GetApi, SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";

const AdminTicketList = () => {
  const closeTicketRef = useModalRef();
  const { push } = useRouter();

  const { mutate: closeTicket, isPending: isClosingTicket } = useApiMutation({
    url: "",
    invalidateQueries: [GetApi.adminTicket.key],
    onSuccess: () => closeTicketRef.current.close(),
  });

  const mobileCard: MobileCardConfig<any> = {
    badge: (row) => (
      <Badge className="w-full" variant="outlined">
        {TICKET_PRIORITY_META[row?.priority]?.label}
      </Badge>
    ),
    title: {
      field: "subject",
    },
    subtitle: {
      field: "createdByName",
      label: "نام کاربر",
    },
    summary: [
      {
        field: "code",
        label: "شناسه تیکت",
      },
      {
        field: "category",
        label: "دسته‌بندی",
        render: ({ value }) => TICKET_CATEGORY_LABEL[value],
      },
      {
        type: "divider",
      },
      {
        field: "createdAt",
        label: "تاریخ ارسال",
        hasDateFormatter: true,
      },
      {
        field: "status",
        label: "وضعیت",
        render: ({ value }) => TICKET_STATUS_META[value]?.label,
      },
    ],
    footer: ({}) => (
      <div className="gap-8x flex flex-col">
        <Button color="ghost" variant="outlined">
          مشاهده جزئیات
        </Button>
        <Button color="error">بستن تیکت</Button>
      </div>
    ),
  };

  const columns: Column<any>[] = [
    {
      field: "subject",
      title: "موضوع تیکت",
    },
    {
      field: "createdByName",
      title: "نام کاربر",
    },
    {
      field: "code",
      title: "شناسه تیکت",
    },
    {
      field: "category",
      title: "دسته‌بندی",
      render: ({ value }) => TICKET_CATEGORY_LABEL[value],
    },
    {
      field: "createdAt",
      title: "تاریخ ارسال",
      hasDateFormatter: true,
    },
    {
      field: "priority",
      title: "اولویت",
      render: ({ value }) => TICKET_PRIORITY_META[value]?.label,
    },
    {
      field: "status",
      title: "وضعیت",
      render: ({ value }) => TICKET_STATUS_META[value]?.label,
    },
    {
      field: "ac",
      title: "عملیات",
      render: ({ rowData }) => (
        <TableMenuAction
          items={[
            {
              id: "view",
              label: "مشاهده جزئیات",
              onAction: () => push(AllTab.adminTicketDetail.link(rowData?.id)),
            },
            {
              id: "close",
              label: "بستن تیکت",
              tone: "danger",
              icon: IconForbiddenCircle,
              onAction: () => closeTicketRef.current.open(rowData?.id),
              isDisabled: isClosingTicket,
            },
          ]}
          ariaLabel="عملیات"
        />
      ),
    },
  ];

  return (
    <>
      <TableResponsive
        columns={columns}
        mobile={mobileCard}
        onRowClick={(row) => push(AllTab.adminTicketDetail.link(row.id))}
      />
      <ConfirmationModal
        ref={closeTicketRef}
        title="آیا از بستن این تیکت مطمئن هستید؟"
        description="با بستن تیکت، درخواست از حالت فعال خارج می‌شود و رسیدگی به آن پایان‌یافته در نظر گرفته خواهد شد. مطمئن شوید که موضوع به‌طور کامل حل شده است."
        confirmButtonText="بستن تیکت"
        isSubmiting={isClosingTicket}
        handleSubmit={() =>
          closeTicket(
            {},
            SendApi.adminTicketClose(closeTicketRef.current.payload),
          )
        }
      />
    </>
  );
};

export default AdminTicketList;
