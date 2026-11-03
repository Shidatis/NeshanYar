import { formatNumber } from "st/utils/parser";
import type { PrViewItemRow } from "./PrViewItemsTable";
import PrViewItemsTableHost from "./PrViewItemsTableHost";
import type { PublicProforma } from "./prView.types";
import { toPersianDateFull } from "st/utils/utils";

const toman = (value?: number | null) => `${formatNumber(value ?? 0)} تومان`;

const percent = (value?: number | null) =>
  value == null ? "---" : `${formatNumber(value)}٪`;

const PrViewBody = ({ proforma }: { proforma: PublicProforma }) => {
  console.log(proforma, "proforma");

  const items: PrViewItemRow[] = (proforma.items ?? []).map((item, index) => ({
    id: String(index),
    description: item.title,
    quantity: item.quantity,
    unitPrice: item.unitPriceToman,
    totalPrice: item.lineTotalToman,
  }));

  return (
    <div className="border-border-default rounded-16r p-16x lg:p-32x gap-32x flex flex-col border">
      {/* sec1 */}
      <div className="rounded-12r p-16x gap-16x bg-surface-brandSubtle flex flex-col">
        <h6 className="heading-6 text-font-brand">پیشنهاد قیمت و خدمات</h6>
        <div className="gap-8x flex flex-col">
          <span className="body-Blg">{proforma.title}</span>
          <span className="body-base">
            شماره پیش‌فاکتور: {proforma.codeLabel}
          </span>
        </div>
      </div>

      {/* sec2 */}
      <div className="gap-8x flex flex-col">
        <div className="p-16x gap-16x flex flex-col justify-between md:flex-row md:flex-wrap md:items-center">
          <InfoDetail title="صادرکننده" value={proforma.workspaceName} />
          <InfoDetail title="تلفن" value="---" />
          <InfoDetail title="آدرس" value="---" />
          <InfoDetail title="مشتری" value="---" />
          <InfoDetail title="شماره تماس مشتری" value="---" />
        </div>
        <div className="bg-surface-default rounded-8r p-16x gap-16x flex flex-col justify-around sm:flex-row">
          <InfoDetail title="تاریخ صدور" value="---" />
          <InfoDetail
            title="اعتبار پیشنهاد تا"
            value={toPersianDateFull(proforma.validUntil)}
          />
        </div>
      </div>

      {/* sec4 */}
      <div className="gap-16x flex flex-col">
        <h5 className="heading-b5">اقلام و خدمات</h5>
        <PrViewItemsTableHost items={items} />
      </div>

      {/* sec5 */}
      <div className="border-border-default bg-surface-default p-24x gap-16x flex flex-col border-t">
        <div className="gap-16x flex items-center justify-between">
          <h6 className="heading-6">جمع اقلام</h6>
          <span className="body-Bmd">{toman(proforma.subtotalToman)}</span>
        </div>
        <div className="gap-16x flex items-center justify-between">
          <h6 className="heading-6">تخفیف</h6>
          <span className="body-Bmd">
            {formatNumber(proforma.discountToman)} تومان
          </span>
        </div>
        <div className="gap-16x flex items-center justify-between">
          <h6 className="heading-6">مالیات</h6>
          <span className="body-Bmd">---</span>
        </div>
        <div className="bg-border-subtle h-px w-full" />
        <div className="gap-16x flex items-center justify-between">
          <h6 className="heading-5">مبلغ نهایی</h6>
          <span className="body-Blg">{toman(proforma.finalToman)}</span>
        </div>
      </div>

      {/* sec6 */}
      <div className="gap-16x flex flex-col">
        <h5 className="heading-b5">شرایط و توضیحات</h5>
        <div className="bg-surface-brandSubtle p-16x rounded-8r body-base flex">
          {`${percent(proforma.paymentTerm?.startPercent)} مبلغ هنگام تأیید سفارش و ${percent(proforma.paymentTerm?.endPercent)} باقی‌مانده پیش از نصب دریافت می‌شود. زمان تحویل از تاریخ تأیید نهایی طرح و پرداخت پیش‌پرداخت محاسبه خواهد شد. هرگونه تغییر در ابعاد یا متریال ممکن است بر مبلغ نهایی اثر بگذارد.`}
        </div>
      </div>
    </div>
  );
};

const InfoDetail = ({ title, value }: { title: string; value: string }) => {
  return (
    <div className="gap-8x flex flex-col">
      <h6 className="heading-6 text-font-neutral">{title}</h6>
      <span className="body-Bbase">{value}</span>
    </div>
  );
};

export default PrViewBody;
