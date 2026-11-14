"use client";

import {
  formatTicketUpdatedAt,
  Ticket,
  TICKET_CATEGORY_LABEL,
  TICKET_PRIORITY_META,
  TICKET_STATUS_META,
  TicketDetail,
} from "@/modules/dashboard/tickets/ticket.types";
import { IconArrowLeft } from "icons";
import { useState } from "react";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import Combobox, { ComboOption } from "st/components/Form/Combobox/Combobox";
import LoadingSpinner from "st/components/LoadingSpinner";
import { GetApi, SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { useSmartBack } from "st/hooks/useSmartBack";
import AdminTicketConversation from "./AdminTicketConversation";

const AdminTicketDetail = ({ ticketId }: { ticketId: string }) => {
  const closeTicketModalRef = useModalRef();
  const [selectedStatus, setSelectedStatus] = useState<ComboOption | null>(
    null,
  );
  const [selectedPriority, setSelectedPriority] = useState<ComboOption | null>(
    null,
  );

  const { data, isLoading, isError } = useApiQuery<{
    data: TicketDetail;
  }>({
    url: GetApi.adminTicketDetail.url(ticketId),
    queryKey: GetApi.adminTicketDetail.key(ticketId),
    onSuccess: () => {
      setSelectedStatus(null);
      setSelectedPriority(null);
    },
  });

  const { mutate: closeTicket, isPending: isClosing } = useApiMutation<
    { data: Ticket },
    undefined
  >({
    url: SendApi.adminTicketClose(ticketId),
    method: "POST",
    successMessage: "تیکت با موفقیت بسته شد",
    invalidateQueries: [
      GetApi.adminTicketDetail.key(ticketId),
      GetApi.adminTicket.key,
    ],
    onSuccess: () => {
      closeTicketModalRef.current?.close();
    },
  });

  const { mutate: editTicket, isPending: isEditing } = useApiMutation({
    url: SendApi.adminTicketEdit(ticketId),
    method: "PATCH",
    successMessage: "تغییرات تیکت با موفقیت ذخیره شد",
    invalidateQueries: [
      GetApi.adminTicketDetail.key(ticketId),
      GetApi.adminTicket.key,
    ],
  });
  const goBack = useSmartBack(AllTab.adminTickets.link);

  if (isLoading) return <LoadingSpinner />;

  const backButton = (
    <Button
      color="ghost"
      className="bg-surface-default w-full sm:w-auto"
      iconLeft={<IconArrowLeft />}
      onPress={goBack}
    >
      بازگشت
    </Button>
  );

  const ticket = data?.data;
  const messages = ticket?.messages ?? [];

  if (isError || !ticket) {
    return (
      <div className="p-16x gap-16x flex flex-col items-start">
        <p className="body-base">تیکت یافت نشد.</p>
        {backButton}
      </div>
    );
  }

  const status = TICKET_STATUS_META[ticket.status];
  const priority = TICKET_PRIORITY_META[ticket.priority];
  const isClosed = ticket.status === "closed";

  return (
    <div className="gap-16x px-16x pt-16x mb-16x flex min-w-0 flex-col md:pt-0">
      <div className="bg-surface-defaultWhite p-16x -mx-16x -mt-16x sticky top-0 z-50 shadow-sm sm:hidden">
        {backButton}
      </div>

      <div className="border-border-subtle rounded-12r p-16x gap-16x flex flex-col-reverse border lg:flex-row lg:items-center lg:justify-between">
        <div className="gap-12x flex min-w-0 flex-col">
          <h5 className="heading-b6 text-font-default">{ticket.subject}</h5>
          <div className="gap-12x md:gap-16x flex flex-col md:flex-row md:flex-wrap md:items-center">
            <div className="gap-8x flex flex-wrap md:order-last">
              <Badge color="neutral" size="md">
                {`وضعیت: ${status.label}`}
              </Badge>
              <Badge color="neutral" size="md">
                {`اولویت: ${priority.label}`}
              </Badge>
            </div>
            <p className="body-base text-font-default">
              <span className="text-font-neutral">دسته‌بندی: </span>
              {TICKET_CATEGORY_LABEL[ticket.category]}
            </p>
            <p className="body-base text-font-default">
              <span className="text-font-neutral">آخرین به‌روزرسانی: </span>
              {formatTicketUpdatedAt(ticket.lastActivityAt)}
            </p>
          </div>
        </div>
        <div className="gap-8x flex shrink-0 flex-col sm:flex-row">
          <Button
            color="error"
            className="w-full sm:w-auto"
            onPress={() => closeTicket(undefined)}
            isDisabled={isClosed}
            isPending={isClosing}
          >
            بستن تیکت
          </Button>
          <div className="hidden shrink-0 sm:block">{backButton}</div>
        </div>
      </div>

      <div className="gap-16x flex min-w-0 flex-col lg:flex-row lg:items-start">
        <AdminTicketConversation
          ticketId={ticket.id}
          canReply={!isClosed}
          messages={messages}
        />

        <aside className=" bg-surface-default rounded-12r p-16x gap-16x flex w-full shrink-0 flex-col  lg:w-[360px]">
          <h6 className="heading-b6 text-font-default border-border-light pb-4x border-border-subtle border-b">
            تغییرات تیکت
          </h6>
          <Combobox
            label="تغییر وضعیت تیکت"
            value={
              selectedStatus ?? {
                id: ticket.status,
                label: TICKET_STATUS_META[ticket.status].label,
              }
            }
            items={Object.entries(TICKET_STATUS_META).map(([id, meta]) => ({
              id,
              label: meta.label,
            }))}
            onChange={setSelectedStatus}
            hasClear={false}
            isDisabled={isClosed}
          />
          <Combobox
            label="تغییر اولویت تیکت"
            value={
              selectedPriority ?? {
                id: ticket.priority,
                label: TICKET_PRIORITY_META[ticket.priority].label,
              }
            }
            items={Object.entries(TICKET_PRIORITY_META).map(([id, meta]) => ({
              id,
              label: meta.label,
            }))}
            onChange={setSelectedPriority}
            hasClear={false}
            isDisabled={isClosed}
          />
          <Button
            className="w-full"
            isPending={isEditing}
            isDisabled={isClosed}

            onPress={() =>
              editTicket({
                status: selectedStatus?.id ?? ticket.status,
                priority: selectedPriority?.id ?? ticket.priority,
              })
            }
          >
            ذخیره تغییرات
          </Button>
        </aside>
      </div>
    </div>
  );
};

export default AdminTicketDetail;
