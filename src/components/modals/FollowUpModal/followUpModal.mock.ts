import type { FollowUpOpportunityInfo } from "./followUpModal.types";

/** Opportunity data of the follow-up modal that has no API yet; replace when the APIs connect. */
export const MOCK_FOLLOW_UP_OPPORTUNITY: FollowUpOpportunityInfo = {
  customerName: "شرکت آریا",
  customerPhone: "09112345678",
  stage: "decision",
  owner: { id: "user-1", label: "محمد علوی" },
  ownerOptions: [
    { id: "user-1", label: "محمد علوی" },
    { id: "user-2", label: "علی رضایی" },
    { id: "user-3", label: "سارا محمدی" },
  ],
  proformas: [
    {
      id: "pf-124",
      code: "124",
      version: 2,
      amountToman: 125_000_000,
      createdAt: "2026-10-16T08:00:00.000Z",
      expiresAt: "2026-11-10T08:00:00.000Z",
      isFinal: true,
      paymentStatusLabel: "پرداخت نشده",
      // Placeholder path; replace with the backend share link (e.g. POST /proformas/{id}/share-link).
      shareUrl: "/p/pf-124",
      items: [
        { id: "1", title: "تابلو چلنیوم", quantity: 2, amountToman: 90_000_000 },
        { id: "2", title: "تابلو پلکسی", quantity: 1, amountToman: 35_000_000 },
      ],
    },
    {
      id: "pf-118",
      code: "118",
      version: 1,
      amountToman: 110_000_000,
      createdAt: "2026-10-09T08:00:00.000Z",
      expiresAt: "2026-11-03T08:00:00.000Z",
      isFinal: false,
      paymentStatusLabel: "پرداخت نشده",
      // Placeholder path; replace with the backend share link.
      shareUrl: "/p/pf-118",
      items: [
        { id: "1", title: "تابلو چلنیوم", quantity: 2, amountToman: 80_000_000 },
        { id: "2", title: "تابلو پلکسی", quantity: 1, amountToman: 30_000_000 },
      ],
      description: "نسخه اول بدون نورپردازی پشت تابلو.",
    },
  ],
};
