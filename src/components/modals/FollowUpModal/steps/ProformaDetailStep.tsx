import type { SalesOpStage } from "@/modules/dashboard/opportunity/opportunity.types";
import type { ReactNode } from "react";
import FaqItem from "st/components/Accordion/FaqItem";
import Button from "st/components/Button";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";
import { StepFooter } from "../FollowUpModalParts";
import { STAGE_LABELS } from "../followUpModal.constants";
import type { FollowUpProforma } from "../followUpModal.types";

const toman = (value: number) => `${formatNumber(value)} تومان`;

const Field = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="gap-4x flex min-w-0 flex-col">
    <span className="body-base text-font-default">{label}</span>
    <span className="body-base text-font-brand">{value}</span>
  </div>
);

type Props = {
  proforma: FollowUpProforma;
  customerName: string;
  opportunityTitle: string;
  stage: SalesOpStage;
  onEdit: () => void;
  onBack: () => void;
};

/** جزئیات پیش‌فاکتور */
const ProformaDetailStep = ({
  proforma,
  customerName,
  opportunityTitle,
  stage,
  onEdit,
  onBack,
}: Props) => (
  <div className="gap-24x flex flex-col">
    <div className="border-border-subtle rounded-12r p-12x gap-12x md:p-16x md:gap-16x flex flex-col border">
      <div className="border-border-subtle pb-12x md:pb-16x gap-8x flex items-start justify-between border-b border-dashed">
        <div className="gap-4x flex flex-col">
          <p className="heading-b6 text-font-default">
            پیش‌فاکتور #{proforma.code}
          </p>
          <p className="body-xs text-font-brand">نسخه {proforma.version}</p>
        </div>
        <div className="gap-4x flex flex-col items-end">
          <p className="heading-b6 text-font-default">
            {toman(proforma.amountToman)}
          </p>
          <p className="body-xs text-font-brand">مبلغ کل</p>
        </div>
      </div>
      <div className="gap-12x md:gap-16x grid grid-cols-2">
        <Field label="مشتری" value={customerName} />
        <Field label="پروژه" value={opportunityTitle} />
        <Field label="تاریخ ایجاد" value={toJalali(proforma.createdAt)} />
        <Field label="تاریخ انقضا فاکتور" value={toJalali(proforma.expiresAt)} />
        <Field label="مرحله" value={STAGE_LABELS[stage]} />
        <Field label="وضعیت پرداخت" value={proforma.paymentStatusLabel} />
      </div>
    </div>

    <div className="gap-12x flex flex-col">
      <p className="heading-b6 text-font-default">اقلام پیش‌فاکتور</p>
      <div className="gap-8x flex flex-col md:hidden">
        {proforma.items.map((item, index) => (
          <FaqItem
            key={item.id}
            title={item.title}
            size="sm"
            defaultOpen={index === 0}
          >
            <div className="gap-12x flex flex-col">
              <Field label="نام محصول" value={item.title} />
              <Field label="تعداد" value={item.quantity} />
              <Field label="مبلغ" value={toman(item.amountToman)} />
              <Field label="تاریخ ثبت" value={toJalali(proforma.createdAt)} />
            </div>
          </FaqItem>
        ))}
      </div>
      <div className="border-border-subtle rounded-12r hidden overflow-hidden border md:block">
        <table className="body-base w-full">
          <thead className="bg-surface-brandSubtle text-font-default">
            <tr>
              <th className="p-12x text-start font-normal">کالا</th>
              <th className="p-12x text-start font-normal">تعداد</th>
              <th className="p-12x text-end font-normal">مبلغ</th>
            </tr>
          </thead>
          <tbody>
            {proforma.items.map((item) => (
              <tr key={item.id} className="border-border-subtle border-t">
                <td className="p-12x text-font-brand">{item.title}</td>
                <td className="p-12x text-font-default">{item.quantity}</td>
                <td className="p-12x text-font-default text-end">
                  {toman(item.amountToman)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    <div className="gap-8x flex flex-col">
      <p className="heading-b6 text-font-default">توضیحات پیش‌فاکتور</p>
      <p className="body-base text-font-neutral whitespace-pre-wrap">
        {proforma.description ||
          "هیچ توضیحی برای این پیش‌فاکتور نوشته نشده است."}
      </p>
    </div>

    <StepFooter onBack={onBack}>
      <Button className="w-full" onPress={onEdit}>
        ویرایش پیش‌فاکتور
      </Button>
    </StepFooter>
  </div>
);

export default ProformaDetailStep;
