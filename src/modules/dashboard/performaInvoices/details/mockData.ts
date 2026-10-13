export type PerformaInvoiceItemRow = {
  id: string;
  description: string;
  descriptionSub?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
};

export type PerformaInvoiceDetailData = {
  id: string;
  code: string;
  statusLabel: string;
  approvalLabel: string;
  sendHint: string;
  customerName: string;
  customerFullName: string;
  customerPhone: string;
  customerId?: string;
  saleOpTitle: string;
  saleOpStage: string;
  saleOpValue: number;
  saleOpId?: string;
  ownerName: string;
  paymentAdvancePercent: number;
  paymentRemainPercent: number;
  validityDays: number;
  items: PerformaInvoiceItemRow[];
  itemsSubtotal: number;
  discount: number;
  extraCosts: number;
  finalAmount: number;
};

export const MOCK_PERFORMA_INVOICE: PerformaInvoiceDetailData = {
  id: "PF-1048",
  code: "PF-1048",
  statusLabel: "پیش‌نویس",
  approvalLabel: "تایید شده",
  sendHint: "ارسال پیش‌فاکتور. هنوز برای مشتری ارسال نشده است.",
  customerName: "مجتمع الماس",
  customerFullName: "مجتمع تجاری الماس",
  customerPhone: "09123344556",
  saleOpTitle: "تابلو سردر فروشگاه",
  saleOpStage: "قیمت‌گذاری",
  saleOpValue: 125_000_000,
  ownerName: "علی رضایی",
  paymentAdvancePercent: 50,
  paymentRemainPercent: 50,
  validityDays: 7,
  items: [
    {
      id: "1",
      description: "تابلو سردر فروشگاه الماس",
      descriptionSub: "حروف چنلیوم - نقره‌ای - لبه ۰.۹ دو لایه",
      quantity: 2,
      unitPrice: 12_000_000,
      totalPrice: 24_000_000,
    },
    {
      id: "2",
      description: "کامپوزیت تابلویی مشکی براق",
      quantity: 1,
      unitPrice: 1_500_000,
      totalPrice: 1_500_000,
    },
  ],
  itemsSubtotal: 25_500_000,
  discount: 0,
  extraCosts: 0,
  finalAmount: 25_500_000,
};

export const getMockPerformaInvoice = (
  id: string,
): PerformaInvoiceDetailData => ({
  ...MOCK_PERFORMA_INVOICE,
  id,
  code: id.startsWith("PF-") ? id : `PF-${id}`,
});
