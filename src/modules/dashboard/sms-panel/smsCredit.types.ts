/** GET /sms-marketing/credit/tariff */
export type SmsTariffTier = {
  amountFromToman: number;
  amountToToman: number | null;
  partsFrom: number;
  partsTo: number | null;
  partsLabel: string;
  unitPriceToman: number;
  discountPercent: number;
};

export type SmsCreditTariffResponse = {
  data: {
    subscriptionSmsParts: number;
    purchasedSmsParts: number;
    smsCreditParts: number;
    minAmountToman: number;
    suggestedAmountsToman: number[];
    baseUnitPriceToman: number;
    partRule: string;
    tiers: SmsTariffTier[];
  };
};

/** POST /sms-marketing/credit */
export type StartSmsCreditBody = {
  amountToman: number;
};

export type SmsCreditCheckoutResponse = {
  data: {
    purchaseId: string;
    amountToman: number;
    walletAmountToman: number;
    gatewayAmountToman: number;
    paid: boolean;
    authority: string | null;
    paymentUrl: string | null;
    parts: number;
    creditBalanceParts: number;
  };
};

/** GET /sms-marketing/credit/quote */
export type SmsCreditQuoteResponse = {
  data: {
    amountToman: number;
    unitPriceToman: number;
    baseUnitPriceToman: number;
    parts: number;
    discountPercent: number;
    savingsToman: number;
    minAmountToman: number;
    suggestedAmountsToman: number[];
    subscriptionSmsParts: number;
    purchasedSmsParts: number;
    smsCreditParts: number;
  };
};
