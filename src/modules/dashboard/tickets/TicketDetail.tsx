"use client";

import { IconArrowLeft } from "icons";
import { useParams } from "next/navigation";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { AllTab } from "st/constants/tabular";
import { useSmartBack } from "st/hooks/useSmartBack";
import TicketConversation from "./TicketConversation";
import { MOCK_TICKETS } from "./tickets.mock";
import {
  formatTicketUpdatedAt,
  TICKET_CATEGORY_LABEL,
  TICKET_PRIORITY_META,
  TICKET_STATUS_META,
} from "./ticket.types";

const TicketDetail = () => {
  const { id } = useParams<{ id: string }>();
  const goBack = useSmartBack(AllTab.tickets.link);
  const ticket = MOCK_TICKETS.find((item) => item.id === id);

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

  if (!ticket) {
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

      <div className="border-border-subtle rounded-12r p-16x gap-16x flex flex-col border lg:flex-row lg:items-center lg:justify-between">
        <div className="gap-12x flex min-w-0 flex-col">
          <h5 className="heading-b6 text-font-default">{ticket.subject}</h5>
          <div className="gap-12x md:gap-16x flex flex-col md:flex-row md:flex-wrap md:items-center">
            <div className="gap-8x flex flex-wrap md:order-last">
              <Badge color={status.color} size="md">
                {`وضعیت: ${status.label}`}
              </Badge>
              <Badge color={priority.color} size="md">
                {`اولویت: ${priority.label}`}
              </Badge>
            </div>
            <p className="body-base text-font-default">
              <span className="text-font-neutral">دسته‌بندی: </span>
              {TICKET_CATEGORY_LABEL[ticket.category]}
            </p>
            <p className="body-base text-font-default">
              <span className="text-font-neutral">آخرین به‌روزرسانی: </span>
              {formatTicketUpdatedAt(ticket.updatedAt)}
            </p>
          </div>
        </div>
        <div className="gap-8x flex shrink-0 flex-col sm:flex-row">
          {/* No close endpoint yet */}
          {!isClosed && (
            <Button color="error" className="w-full sm:w-auto" isDisabled>
              بستن تیکت
            </Button>
          )}
          <div className="hidden shrink-0 sm:block">{backButton}</div>
        </div>
      </div>

      <TicketConversation ticketId={ticket.id} canReply={!isClosed} />
    </div>
  );
};

export default TicketDetail;
