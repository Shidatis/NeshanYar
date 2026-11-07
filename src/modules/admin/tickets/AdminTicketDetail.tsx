"use client";

import { IconArrowLeft } from "icons";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { AllTab } from "st/constants/tabular";
import { useSmartBack } from "st/hooks/useSmartBack";

const AdminTicketDetail = () => {
  const goBack = useSmartBack(AllTab.adminTickets.link);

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

  return (
    <div className="gap-16x px-16x pt-16x mb-16x flex min-w-0 flex-col md:pt-0">
      <div className="bg-surface-defaultWhite p-16x -mx-16x -mt-16x sticky top-0 z-50 shadow-sm sm:hidden">
        {backButton}
      </div>

      <div className="border-border-subtle rounded-12r p-16x gap-16x flex flex-col border lg:flex-row lg:items-center lg:justify-between">
        <div className="gap-12x flex min-w-0 flex-col">
          <h5 className="heading-b6 text-font-default">---</h5>
          <div className="gap-12x md:gap-16x flex flex-col md:flex-row md:flex-wrap md:items-center">
            <div className="gap-8x flex flex-wrap md:order-last">
              <Badge color="neutral" size="md">
                وضعیت: ---
              </Badge>
              <Badge color="neutral" size="md">
                اولویت: ---
              </Badge>
            </div>
            <p className="body-base text-font-default">
              <span className="text-font-neutral">دسته‌بندی: </span>
              ---
            </p>
            <p className="body-base text-font-default">
              <span className="text-font-neutral">آخرین به‌روزرسانی: </span>
              ---
            </p>
          </div>
        </div>
        <div className="gap-8x flex shrink-0 flex-col sm:flex-row">
          {/* TODO: wire to the admin close-ticket endpoint once it exists. */}
          <Button color="error" className="w-full sm:w-auto" isDisabled>
            بستن تیکت
          </Button>
          <div className="hidden shrink-0 sm:block">{backButton}</div>
        </div>
      </div>

      {/* Same markup as TicketConversation, without its user-endpoint mutation. */}
      <section className="border-border-subtle rounded-12r flex min-w-0 flex-col overflow-hidden border">
        <div className="p-16x md:p-24x gap-8x flex flex-col">
          <h6 className="heading-b6 text-font-default">گفت‌وگوی تیکت</h6>
          <p className="body-base text-font-neutral">
            تمام پیام‌های مشتری و پاسخ‌های تیم
          </p>
        </div>
        <div className="p-16x border-border-subtle border-t">
          <p className="body-base text-font-neutral">
            هنوز پیامی ثبت نشده است.
          </p>
        </div>
      </section>
    </div>
  );
};

export default AdminTicketDetail;
