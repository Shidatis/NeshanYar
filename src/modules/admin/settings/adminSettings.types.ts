export type AdminAiDesignQuota = {
  free: number;
  basic: number;
  advanced: number;
  professional: number;
  trial: number;
};

export type AdminDesignPlanPrices = {
  beginner: number;
  medium: number;
  advanced: number;
};

export type AdminSubscriptionPlanPrices = {
  basic: number;
  advanced: number;
  professional: number;
};

export type AdminSubscriptionDurationOffer = {
  months: number;
  discountPercent: number;
  bonusDays: number;
};

export type AdminSettingsDto = {
  priceCalculateDocumentFreeLimit: number;
  aiDesignQuota: AdminAiDesignQuota;
  aiChatTokenQuota: number;
  designPlanPrices: AdminDesignPlanPrices;
  subscriptionPlanPrices: AdminSubscriptionPlanPrices;
  legacySubscriptionPlanPrices: AdminSubscriptionPlanPrices;
  subscriptionDurationOffers: AdminSubscriptionDurationOffer[];
  legacySubscriptionRegisteredBefore?: string | Record<string, never> | null;
  legacySubscriptionPriceUntil?: string | Record<string, never> | null;
  nestingUploadSvgUrl: string;
  trialDays: number;
};

export type UpdateAdminSettingsDto = {
  priceCalculateDocumentFreeLimit?: number;
  aiDesignQuota?: Partial<AdminAiDesignQuota>;
  aiChatTokenQuota?: number;
  designPlanPrices?: Partial<AdminDesignPlanPrices>;
  subscriptionPlanPrices?: Partial<AdminSubscriptionPlanPrices>;
  legacySubscriptionPlanPrices?: Partial<AdminSubscriptionPlanPrices>;
  subscriptionDurationOffers?: Array<{
    months: number;
    discountPercent?: number;
    bonusDays?: number;
  }>;
  legacySubscriptionRegisteredBefore?: string;
  legacySubscriptionPriceUntil?: string;
  nestingUploadSvgUrl?: string;
  trialDays?: number;
};

export type AdminSettingsLimitValues = {
  priceCalculateDocumentFreeLimit: string;
  aiDesignQuota: {
    free: string;
    basic: string;
    advanced: string;
    professional: string;
    trial: string;
  };
  aiChatTokenQuota: string;
  designPlanPrices: {
    beginner: string;
    medium: string;
    advanced: string;
  };
  subscriptionPlanPrices: {
    basic: string;
    advanced: string;
    professional: string;
  };
  legacySubscriptionPlanPrices: {
    basic: string;
    advanced: string;
    professional: string;
  };
  subscriptionDurationOffers: Array<{
    months: number | null;
    discountPercent: string;
    bonusDays: string;
  }>;
  legacySubscriptionRegisteredBefore: string;
  legacySubscriptionPriceUntil: string;
  nestingUploadSvgUrl: string;
  trialDays: string;
};

const toFormNumber = (value: number | undefined) =>
  value == null ? "" : String(value);

const toDateField = (value: AdminSettingsDto["legacySubscriptionRegisteredBefore"]) =>
  typeof value === "string" ? value : "";

export const EMPTY_LIMIT_VALUES: AdminSettingsLimitValues = {
  priceCalculateDocumentFreeLimit: "",
  aiDesignQuota: {
    free: "",
    basic: "",
    advanced: "",
    professional: "",
    trial: "",
  },
  aiChatTokenQuota: "",
  designPlanPrices: {
    beginner: "",
    medium: "",
    advanced: "",
  },
  subscriptionPlanPrices: {
    basic: "",
    advanced: "",
    professional: "",
  },
  legacySubscriptionPlanPrices: {
    basic: "",
    advanced: "",
    professional: "",
  },
  subscriptionDurationOffers: [],
  legacySubscriptionRegisteredBefore: "",
  legacySubscriptionPriceUntil: "",
  nestingUploadSvgUrl: "",
  trialDays: "",
};

export const mapAdminSettingsToForm = (
  settings: AdminSettingsDto,
): AdminSettingsLimitValues => ({
  priceCalculateDocumentFreeLimit: toFormNumber(
    settings.priceCalculateDocumentFreeLimit,
  ),
  aiDesignQuota: {
    free: toFormNumber(settings.aiDesignQuota?.free),
    basic: toFormNumber(settings.aiDesignQuota?.basic),
    advanced: toFormNumber(settings.aiDesignQuota?.advanced),
    professional: toFormNumber(settings.aiDesignQuota?.professional),
    trial: toFormNumber(settings.aiDesignQuota?.trial),
  },
  aiChatTokenQuota: toFormNumber(settings.aiChatTokenQuota),
  designPlanPrices: {
    beginner: toFormNumber(settings.designPlanPrices?.beginner),
    medium: toFormNumber(settings.designPlanPrices?.medium),
    advanced: toFormNumber(settings.designPlanPrices?.advanced),
  },
  subscriptionPlanPrices: {
    basic: toFormNumber(settings.subscriptionPlanPrices?.basic),
    advanced: toFormNumber(settings.subscriptionPlanPrices?.advanced),
    professional: toFormNumber(settings.subscriptionPlanPrices?.professional),
  },
  legacySubscriptionPlanPrices: {
    basic: toFormNumber(settings.legacySubscriptionPlanPrices?.basic),
    advanced: toFormNumber(settings.legacySubscriptionPlanPrices?.advanced),
    professional: toFormNumber(
      settings.legacySubscriptionPlanPrices?.professional,
    ),
  },
  subscriptionDurationOffers: (settings.subscriptionDurationOffers ?? []).map(
    (offer) => ({
      months: offer.months ?? null,
      discountPercent: toFormNumber(offer.discountPercent),
      bonusDays: toFormNumber(offer.bonusDays),
    }),
  ),
  legacySubscriptionRegisteredBefore: toDateField(
    settings.legacySubscriptionRegisteredBefore,
  ),
  legacySubscriptionPriceUntil: toDateField(settings.legacySubscriptionPriceUntil),
  nestingUploadSvgUrl: settings.nestingUploadSvgUrl ?? "",
  trialDays: toFormNumber(settings.trialDays),
});

const toPatchNumber = (value: string) => {
  if (value === "") return undefined;
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : undefined;
};

export const mapFormToAdminSettingsPatch = (
  values: AdminSettingsLimitValues,
): UpdateAdminSettingsDto => {
  const body: UpdateAdminSettingsDto = {
    priceCalculateDocumentFreeLimit: toPatchNumber(
      values.priceCalculateDocumentFreeLimit,
    ),
    aiDesignQuota: {
      free: toPatchNumber(values.aiDesignQuota.free),
      basic: toPatchNumber(values.aiDesignQuota.basic),
      advanced: toPatchNumber(values.aiDesignQuota.advanced),
      professional: toPatchNumber(values.aiDesignQuota.professional),
      trial: toPatchNumber(values.aiDesignQuota.trial),
    },
    aiChatTokenQuota: toPatchNumber(values.aiChatTokenQuota),
    designPlanPrices: {
      beginner: toPatchNumber(values.designPlanPrices.beginner),
      medium: toPatchNumber(values.designPlanPrices.medium),
      advanced: toPatchNumber(values.designPlanPrices.advanced),
    },
    subscriptionPlanPrices: {
      basic: toPatchNumber(values.subscriptionPlanPrices.basic),
      advanced: toPatchNumber(values.subscriptionPlanPrices.advanced),
      professional: toPatchNumber(values.subscriptionPlanPrices.professional),
    },
    legacySubscriptionPlanPrices: {
      basic: toPatchNumber(values.legacySubscriptionPlanPrices.basic),
      advanced: toPatchNumber(values.legacySubscriptionPlanPrices.advanced),
      professional: toPatchNumber(
        values.legacySubscriptionPlanPrices.professional,
      ),
    },
    subscriptionDurationOffers: values.subscriptionDurationOffers
      .filter((offer) => offer.months != null)
      .map((offer) => ({
        months: Number(offer.months),
        discountPercent: toPatchNumber(offer.discountPercent),
        bonusDays: toPatchNumber(offer.bonusDays),
      })),
    nestingUploadSvgUrl: values.nestingUploadSvgUrl.trim(),
    trialDays: toPatchNumber(values.trialDays),
  };

  if (values.legacySubscriptionRegisteredBefore) {
    body.legacySubscriptionRegisteredBefore =
      values.legacySubscriptionRegisteredBefore;
  }
  if (values.legacySubscriptionPriceUntil) {
    body.legacySubscriptionPriceUntil = values.legacySubscriptionPriceUntil;
  }

  return body;
};
