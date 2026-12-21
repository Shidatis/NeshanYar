"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { formatNumber } from "st/utils/parser";
import { getJalaliParts } from "st/utils/utils";
import {
  INVOICE_TYPE_META,
  SHIPPING_PAYER_OPTIONS,
  invoiceItemName,
  invoiceItemUnit,
  readDecimal,
  type AccountingInvoiceDetail,
} from "./invoices.types";

type Props = {
  detail: AccountingInvoiceDetail;
  workspaceName: string;
};

const PRINT_CSS = `@media print {
  @page {
    size: A4;
    margin: 10mm;
  }
  html, body {
    background: #fff !important;
    color-scheme: light !important;
  }
  body:has([data-invoice-print]) :not([data-invoice-print], [data-invoice-print] *, :has([data-invoice-print])) {
    display: none !important;
  }
  [data-invoice-print] {
    display: block !important;
    position: static !important;
    width: auto !important;
    height: auto !important;
    margin: 0 !important;
    overflow: visible !important;
    background: #fff !important;
    color: #1a1a1a !important;
    color-scheme: light !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}

[data-invoice-print] {
  font-family: var(--fontfamily-shabnam), Tahoma, sans-serif;
  font-size: 9.5pt;
  line-height: 1.5;
  color: #1a1a1a;
  background: #fff;
}
[data-invoice-print] * { box-sizing: border-box; }
[data-invoice-print] h1,
[data-invoice-print] h2,
[data-invoice-print] p { margin: 0; }
.inv-frame {
  border: 1.2pt solid #1a1a1a;
  padding: 2.2mm;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}
.inv-inner {
  position: relative;
  border: 0.4pt solid #1a1a1a;
  padding: 4mm;
  background: #fff;
}
.inv-banner {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 4mm;
  background: #fff;
  color: #1a1a1a;
  padding: 1mm 1mm 3.5mm;
  border-bottom: 0.8pt solid #1a1a1a;
  break-inside: avoid;
  page-break-inside: avoid;
}
.inv-kicker {
  display: block;
  margin-bottom: 1mm;
  color: #5c5c5c;
  font-size: 8pt;
}
.inv-issuer strong {
  display: block;
  font-size: 12pt;
  font-weight: 700;
  word-break: break-word;
}
.inv-title { text-align: center; }
.inv-title h1 {
  display: inline-block;
  border: 0.8pt solid #1a1a1a;
  padding: 1.5mm 5mm;
  font-size: 15pt;
  font-weight: 700;
  letter-spacing: 0;
}
.inv-void-label {
  display: inline-block;
  margin-top: 1.5mm;
  border: 0.8pt solid #1a1a1a;
  padding: 0.4mm 2.5mm;
  color: #1a1a1a;
  font-size: 8pt;
  font-weight: 700;
}
.inv-meta {
  margin: 0;
  justify-self: end;
  text-align: left;
}
.inv-meta div {
  display: flex;
  gap: 2mm;
  align-items: baseline;
}
.inv-meta dt {
  color: #5c5c5c;
  font-size: 8pt;
}
.inv-meta dd {
  margin: 0;
  font-size: 10.5pt;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.inv-parties {
  display: grid;
  grid-template-columns: 1fr 1fr;
  margin-top: 3mm;
  border: 0.4pt solid #1a1a1a;
  break-inside: avoid;
  page-break-inside: avoid;
}
.inv-party {
  padding: 2.5mm 3.5mm;
  background: #f7f7f7;
}
.inv-party + .inv-party { border-right: 0.4pt solid #1a1a1a; }
.inv-party h2 {
  margin-bottom: 1mm;
  color: #5c5c5c;
  font-size: 8pt;
  font-weight: 500;
}
.inv-party p { font-size: 11pt; font-weight: 700; }
.inv-party .inv-phone {
  margin-top: 0.8mm;
  font-size: 9pt;
  font-weight: 400;
}
.inv-table {
  width: 100%;
  margin-top: 3mm;
  border-collapse: collapse;
  table-layout: fixed;
}
.inv-table th,
.inv-table td {
  border: 0.4pt solid #1a1a1a;
  padding: 1.6mm 1.4mm;
  vertical-align: middle;
}
.inv-table thead { display: table-header-group; }
.inv-table th {
  background: #f3f3f3;
  color: #1a1a1a;
  font-size: 8pt;
  font-weight: 700;
  text-align: center;
}
.inv-table td { background: #fff; font-size: 9pt; }
.inv-table tbody tr:nth-child(even) td { background: #f7f7f7; }
.inv-table td.inv-amount {
  color: #1a1a1a;
  font-weight: 700;
}
.inv-table .name { text-align: right; word-break: break-word; }
.inv-table .center { text-align: center; }
.inv-table .num {
  direction: ltr;
  text-align: center;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.inv-empty { text-align: center; color: #5c5c5c; }
.inv-foot {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(58mm, 0.8fr);
  gap: 3mm;
  margin-top: 3mm;
  break-inside: avoid;
  page-break-inside: avoid;
}
.inv-notes {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 2.5mm;
  border: 0.4pt solid #1a1a1a;
  padding: 3mm;
  background: #fff;
}
.inv-note-label {
  display: block;
  margin-bottom: 0.8mm;
  color: #5c5c5c;
  font-size: 8pt;
}
.inv-words {
  color: #1a1a1a;
  font-size: 10pt;
  font-weight: 700;
}
.inv-sum {
  width: 100%;
  border-collapse: collapse;
}
.inv-sum th,
.inv-sum td {
  border: 0.4pt solid #1a1a1a;
  padding: 1.5mm 2mm;
}
.inv-sum th {
  background: #fff;
  color: #1a1a1a;
  font-size: 8.5pt;
  font-weight: 500;
  text-align: right;
}
.inv-sum td {
  direction: ltr;
  background: #fff;
  font-variant-numeric: tabular-nums;
  text-align: right;
  white-space: nowrap;
  font-size: 9.5pt;
}
.inv-sum .grand th,
.inv-sum .grand td {
  background: #f3f3f3;
  border-color: #1a1a1a;
  color: #1a1a1a;
  font-size: 10.5pt;
  font-weight: 700;
}
.inv-signs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3mm;
  margin-top: 3mm;
  break-inside: avoid;
  page-break-inside: avoid;
}
.inv-sign {
  min-height: 28mm;
  border: 0.4pt solid #1a1a1a;
  background: #fff;
  padding: 2.5mm 3mm;
}
.inv-sign span {
  display: block;
  color: #5c5c5c;
  font-size: 8pt;
}
.inv-footer {
  margin-top: 2.5mm;
  color: #5c5c5c;
  font-size: 8pt;
  text-align: center;
}
.inv-stamp {
  position: absolute;
  top: 42%;
  left: 18%;
  right: 18%;
  z-index: 2;
  border: 1.4pt solid rgba(26, 26, 26, 0.28);
  padding: 2mm 0;
  color: rgba(26, 26, 26, 0.28);
  font-size: 26pt;
  font-weight: 800;
  text-align: center;
  transform: rotate(-8deg);
  pointer-events: none;
}
.inv-table tr,
.inv-sum tr { break-inside: avoid; page-break-inside: avoid; }
`;

const ONES = [
  "",
  "یک",
  "دو",
  "سه",
  "چهار",
  "پنج",
  "شش",
  "هفت",
  "هشت",
  "نه",
];
const TEENS = [
  "ده",
  "یازده",
  "دوازده",
  "سیزده",
  "چهارده",
  "پانزده",
  "شانزده",
  "هفده",
  "هجده",
  "نوزده",
];
const TENS = [
  "",
  "",
  "بیست",
  "سی",
  "چهل",
  "پنجاه",
  "شصت",
  "هفتاد",
  "هشتاد",
  "نود",
];
const HUNDREDS = [
  "",
  "صد",
  "دویست",
  "سیصد",
  "چهارصد",
  "پانصد",
  "ششصد",
  "هفتصد",
  "هشتصد",
  "نهصد",
];
const SCALES = ["", "هزار", "میلیون", "میلیارد", "تریلیون", "تریلیارد"];

const threeDigits = (value: number) => {
  const parts: string[] = [];
  const hundreds = Math.floor(value / 100);
  const rest = value % 100;
  if (hundreds) parts.push(HUNDREDS[hundreds]);
  if (rest >= 10 && rest < 20) parts.push(TEENS[rest - 10]);
  else {
    const tens = Math.floor(rest / 10);
    const ones = rest % 10;
    if (tens) parts.push(TENS[tens]);
    if (ones) parts.push(ONES[ones]);
  }
  return parts.join(" و ");
};

const rialInWords = (value: number) => {
  const rounded = Math.round(value);
  if (
    rounded < 0 ||
    !Number.isSafeInteger(rounded) ||
    Math.abs(value - rounded) > 0.001
  ) {
    return null;
  }
  if (rounded === 0) return "صفر ریال";
  const groups: string[] = [];
  let rest = rounded;
  let scale = 0;
  while (rest > 0) {
    const chunk = rest % 1000;
    if (chunk) {
      const words = threeDigits(chunk);
      const unit = SCALES[scale];
      if (!unit && scale > 0) return null;
      groups.unshift(unit ? `${words} ${unit}` : words);
    }
    rest = Math.floor(rest / 1000);
    scale += 1;
  }
  return `${groups.join(" و ")} ریال`;
};

const num = (value: unknown) => formatNumber(readDecimal(value), "en");

const formatPrintDate = (value?: string | null) => {
  if (!value) return "—";
  const parts = getJalaliParts(value);
  if (!parts) return value;
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${parts.year}/${pad(parts.month)}/${pad(parts.day)}`;
};

const toFileName = (value: string) =>
  value.replace(/[#\\/:*?"<>|]/g, "").trim();

export const printAccountingInvoice = (number?: string | null) => {
  const previousTitle = document.title;
  const fileName = toFileName(`فاکتور-${number || ""}`.replace(/-$/, ""));
  const restore = () => {
    document.title = previousTitle;
    window.removeEventListener("afterprint", restore);
  };
  if (fileName) document.title = fileName;
  window.addEventListener("afterprint", restore);
  window.print();
};

export default function AccountingInvoicePrintSheet({
  detail,
  workspaceName,
}: Props) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const isSale = detail.type === "sale";
  const partyName = detail.partyName || detail.personName || "—";
  const issuer = workspaceName.trim() || "—";
  const sellerName = isSale ? issuer : partyName;
  const buyerName = isSale ? partyName : issuer;
  const phone = detail.partyMobile?.trim() || "";
  const sellerPhone = isSale ? "" : phone;
  const buyerPhone = isSale ? phone : "";
  const invoiceDate = detail.date || detail.invoiceDate;
  const cancelled =
    detail.isCancelled === true || detail.status === "cancelled";
  const items = detail.items ?? [];
  const returns = detail.returns ?? [];
  const itemsTotal = items.reduce(
    (sum, item) => sum + readDecimal(item.quantity) * readDecimal(item.unitPrice),
    0,
  );
  const rowDiscount = items.reduce(
    (sum, item) => sum + readDecimal(item.discountAmount),
    0,
  );
  const discount =
    detail.discountAmount == null
      ? isSale
        ? rowDiscount
        : 0
      : readDecimal(detail.discountAmount);
  const tax =
    detail.taxAmount == null
      ? items.reduce((sum, item) => sum + readDecimal(item.taxAmount), 0)
      : readDecimal(detail.taxAmount);
  const finalAmount = readDecimal(detail.totalAmount ?? detail.finalAmount);
  const returned = returns.reduce(
    (sum, record) => sum + readDecimal(record.totalAmount),
    0,
  );
  const freight = readDecimal(
    isSale ? detail.saleFreightCost : detail.freightAmount,
  );
  const scaffolding = readDecimal(detail.scaffoldingCost);
  const installation = readDecimal(detail.installationCost);
  const payer =
    SHIPPING_PAYER_OPTIONS.find((option) => option.id === detail.freightPayer)
      ?.label ?? "بدون باربری";
  const freightLabel =
    !isSale && payer !== "بدون باربری"
      ? `هزینه باربری (${payer})`
      : "هزینه باربری";
  const words = rialInWords(finalAmount);
  const description = detail.description?.trim() || "";
  const cancellationReason = detail.cancellationReason?.trim() || "";
  const summary: { label: string; value: string; grand?: boolean }[] = [
    { label: "جمع اقلام", value: num(itemsTotal) },
  ];
  if (scaffolding) summary.push({ label: "هزینه داربست", value: num(scaffolding) });
  if (installation)
    summary.push({ label: "هزینه نصب", value: num(installation) });
  if (freight) summary.push({ label: freightLabel, value: num(freight) });
  summary.push({ label: "تخفیف", value: num(discount) });
  summary.push({ label: "مالیات بر ارزش افزوده", value: num(tax) });
  if (returned) {
    summary.push({ label: "جمع برگشت", value: num(returned) });
    summary.push({
      label: "مبلغ مؤثر پس از برگشت",
      value: num(finalAmount - returned),
    });
  }
  summary.push({ label: "مبلغ نهایی", value: num(finalAmount), grand: true });

  const sheet = (
    <div data-invoice-print className="hidden" dir="rtl">
      <style>{PRINT_CSS}</style>
      <article className="inv-frame">
        <div className="inv-inner">
          {cancelled ? <div className="inv-stamp">باطل شده</div> : null}
          <header className="inv-banner">
            <div className="inv-issuer">
              <span className="inv-kicker">صادرکننده</span>
              <strong>{issuer}</strong>
            </div>
            <div className="inv-title">
              <h1>{`فاکتور ${INVOICE_TYPE_META[detail.type].label}`}</h1>
              {cancelled ? <div className="inv-void-label">باطل شده</div> : null}
            </div>
            <dl className="inv-meta">
              <div>
                <dt>شماره</dt>
                <dd dir="ltr">{detail.number?.trim() || "—"}</dd>
              </div>
              <div>
                <dt>تاریخ</dt>
                <dd dir="ltr">{formatPrintDate(invoiceDate)}</dd>
              </div>
            </dl>
          </header>

          <div className="inv-parties">
            <section className="inv-party">
              <h2>فروشنده</h2>
              <p>{sellerName}</p>
              {sellerPhone ? (
                <p className="inv-phone">
                  تلفن: <span dir="ltr">{sellerPhone}</span>
                </p>
              ) : null}
            </section>
            <section className="inv-party">
              <h2>خریدار</h2>
              <p>{buyerName}</p>
              {buyerPhone ? (
                <p className="inv-phone">
                  تلفن: <span dir="ltr">{buyerPhone}</span>
                </p>
              ) : null}
            </section>
          </div>

          <table className="inv-table">
            <thead>
              <tr>
                <th style={{ width: "6%" }}>ردیف</th>
                <th>شرح کالا یا خدمت</th>
                <th style={{ width: "8%" }}>واحد</th>
                <th className="num" style={{ width: "9%" }}>
                  مقدار
                </th>
                <th className="num" style={{ width: "13%" }}>
                  فی (ریال)
                </th>
                <th className="num" style={{ width: "11%" }}>
                  تخفیف
                </th>
                <th className="num" style={{ width: "11%" }}>
                  مالیات
                </th>
                <th className="num" style={{ width: "14%" }}>
                  مبلغ (ریال)
                </th>
              </tr>
            </thead>
            <tbody>
              {items.length ? (
                items.map((item, index) => (
                  <tr key={item.id || `${item.productId}-${index}`}>
                    <td className="num">{index + 1}</td>
                    <td className="name">{invoiceItemName(item) || "—"}</td>
                    <td className="center">{invoiceItemUnit(item) || "—"}</td>
                    <td className="num">{num(item.quantity)}</td>
                    <td className="num">{num(item.unitPrice)}</td>
                    <td className="num">{num(item.discountAmount)}</td>
                    <td className="num">{num(item.taxAmount)}</td>
                    <td className="num inv-amount">{num(item.lineTotal)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="inv-empty" colSpan={8}>
                    قلمی ثبت نشده است.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="inv-foot">
            <div className="inv-notes">
              <div>
                {words ? (
                  <>
                    <span className="inv-note-label">مبلغ نهایی به حروف</span>
                    <p className="inv-words">{words}</p>
                  </>
                ) : (
                  <p className="inv-words">{`مبلغ نهایی: ${num(finalAmount)} ریال`}</p>
                )}
              </div>
              {description ? (
                <div>
                  <span className="inv-note-label">توضیحات</span>
                  <p>{description}</p>
                </div>
              ) : null}
              {cancelled && cancellationReason ? (
                <div>
                  <span className="inv-note-label">علت ابطال</span>
                  <p>{cancellationReason}</p>
                </div>
              ) : null}
            </div>
            <table className="inv-sum">
              <tbody>
                {summary.map((row) => (
                  <tr key={row.label} className={row.grand ? "grand" : undefined}>
                    <th scope="row">{row.label}</th>
                    <td>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="inv-signs">
            <div className="inv-sign">
              <span>مهر و امضای فروشنده</span>
            </div>
            <div className="inv-sign">
              <span>امضای خریدار</span>
            </div>
          </div>
          <p className="inv-footer">مبالغ به ریال است.</p>
        </div>
      </article>
    </div>
  );

  return createPortal(sheet, document.body);
}
