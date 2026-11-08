"use client";

import { IconArrowLeft } from "icons";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import Combobox from "st/components/Form/Combobox/Combobox";
import TextAreaInput from "st/components/Form/TextAreaInput";
import { AllTab } from "st/constants/tabular";
import { useSmartBack } from "st/hooks/useSmartBack";

const noop = () => {};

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

      <div className="border-border-subtle rounded-12r p-16x gap-16x flex flex-col-reverse border lg:flex-row lg:items-center lg:justify-between">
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

      <div className="gap-16x flex min-w-0 flex-col lg:flex-row lg:items-start">
        <section className="border-border-subtle rounded-12r flex min-w-0 flex-1 flex-col overflow-hidden border">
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
          {/* TODO: wire to the admin ticket reply endpoint once it exists. */}
          <div className="border-border-subtle p-16x md:p-24x gap-16x flex flex-col border-t">
            <TextAreaInput
              label="پاسخ جدید"
              rows={5}
              placeholder="پاسخ مربوط به این تیکت را اینجا وارد کنید"
              value=""
              onChange={noop}
              isDisabled
            />
            <Button className="w-full md:w-auto md:self-start" isDisabled>
              ارسال پاسخ
            </Button>
          </div>
        </section>

        <aside className=" bg-surface-default rounded-12r p-16x gap-16x flex w-full shrink-0 flex-col  lg:w-[360px]">
          <h6 className="heading-b6 text-font-default border-border-light pb-4x border-border-subtle border-b">
            تغییرات تیکت
          </h6>
          <Combobox
            label="تغییر وضعیت تیکت"
            placeholder="---"
            value={null}
            onChange={noop}
            size="sm"
            isDisabled
          />
          <Combobox
            label="تغییر اولویت تیکت"
            placeholder="---"
            value={null}
            onChange={noop}
            size="sm"
            isDisabled
          />
          <Button className="w-full" isDisabled>
            ذخیره تغییرات
          </Button>
        </aside>
      </div>
    </div>
  );
};

export default AdminTicketDetail;
