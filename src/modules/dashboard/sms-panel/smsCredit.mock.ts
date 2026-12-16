/** تعرفه و اعتبار پنل پیامکی — ماک تا API آماده شود */

export const SMS_BASE_COST_TOMAN = 300;
export const SMS_CREDIT_MIN_TOMAN = 150_000;
export const SMS_CREDIT_SLIDER_MAX_TOMAN = 5_000_000;
export const SMS_CREDIT_DEFAULT_TOMAN = 1_000_000;

export const SMS_QUICK_AMOUNTS = [
  500_000, 1_000_000, 2_000_000, 5_000_000,
] as const;

export type SmsCreditTier = {
  id: string;
  minAmount: number;
  /** null = بدون سقف */
  maxAmount: number | null;
  minSms: number;
  maxSms: number | null;
  costPerSms: number;
  discountPercent: number;
};

export const SMS_CREDIT_TIERS: SmsCreditTier[] = [
  {
    id: "t1",
    minAmount: 150_000,
    maxAmount: 500_000,
    minSms: 500,
    maxSms: 2_000,
    costPerSms: 300,
    discountPercent: 0,
  },
  {
    id: "t2",
    minAmount: 500_000,
    maxAmount: 1_000_000,
    minSms: 2_000,
    maxSms: 4_000,
    costPerSms: 250,
    discountPercent: 10,
  },
  {
    id: "t3",
    minAmount: 1_000_000,
    maxAmount: 2_000_000,
    minSms: 4_000,
    maxSms: 8_000,
    costPerSms: 200,
    discountPercent: 20,
  },
  {
    id: "t4",
    minAmount: 2_000_000,
    maxAmount: 5_000_000,
    minSms: 8_000,
    maxSms: 20_000,
    costPerSms: 150,
    discountPercent: 30,
  },
  {
    id: "t5",
    minAmount: 5_000_000,
    maxAmount: 10_000_000,
    minSms: 20_000,
    maxSms: 40_000,
    costPerSms: 100,
    discountPercent: 40,
  },
  {
    id: "t6",
    minAmount: 10_000_000,
    maxAmount: null,
    minSms: 40_000,
    maxSms: null,
    costPerSms: 50,
    discountPercent: 50,
  },
];

export function findSmsCreditTier(amount: number): SmsCreditTier {
  const sorted = [...SMS_CREDIT_TIERS].sort(
    (a, b) => b.minAmount - a.minAmount,
  );
  return (
    sorted.find((tier) => amount >= tier.minAmount) ?? SMS_CREDIT_TIERS[0]
  );
}

export function calcSmsCreditQuote(amount: number) {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  const tier = findSmsCreditTier(safeAmount);
  const smsCount =
    tier.costPerSms > 0 ? Math.floor(safeAmount / tier.costPerSms) : 0;
  const savingsToman = Math.max(
    0,
    smsCount * (SMS_BASE_COST_TOMAN - tier.costPerSms),
  );

  return {
    tier,
    smsCount,
    costPerSms: tier.costPerSms,
    discountPercent: tier.discountPercent,
    savingsToman,
  };
}
