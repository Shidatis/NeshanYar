import type {
  ProformaListItem,
  ProformaListResponse,
} from "@/modules/dashboard/performaInvoices/proforma.types";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import type { FollowUpProforma } from "./followUpModal.types";

// TEMP: disable after testing the follow-up proforma flow.
const USE_MOCK_PROFORMA = true;
const MOCK_PROFORMA: FollowUpProforma = {
  id: "mock-proforma-001",
  code: "PF-1405-001",
  codeLabel: "پیش‌فاکتور ۱۴۰۵-۰۰۱",
  title: "پیش‌فاکتور تست اشتراک‌گذاری",
  customerName: "شرکت آریا",
  customerPhone: "09112345678",
  amountToman: 125_000_000,
  status: "approved",
  statusLabel: "تأیید شده",
  isFinal: true,
  createdAt: "2026-10-20T07:00:00.000Z",
  validUntil: "2026-11-20T07:00:00.000Z",
  shareUrl: "/p/mock-proforma-001",
};

// ASSUMPTION: the list has no "final" flag; an approved proforma counts as the final version.
const isFinalProforma = (item: ProformaListItem) => item.status === "approved";

/** The only place an API proforma is mapped to the modal's shape */
const toFollowUpProforma = (item: ProformaListItem): FollowUpProforma => ({
  id: item.id,
  code: item.code,
  codeLabel: item.codeLabel,
  title: item.title,
  customerName: item.customer.fullName,
  customerPhone: item.customer.primaryPhone,
  amountToman: item.finalToman,
  status: item.status,
  statusLabel: item.statusLabel,
  isFinal: isFinalProforma(item),
  createdAt: item.createdAt,
  validUntil: item.validUntil,
  // PLACEHOLDER: the list has no public link (customer page: GET /proformas/public/{token}).
  shareUrl: `/p/${item.id}`,
});

/** Proformas of a sales opportunity (first page, API default limit 10) */
export function useFollowUpProformas(opportunityId?: string) {
  const query = useApiQuery<ProformaListResponse>({
    url: GetApi.proformas.url,
    queryKey: [...GetApi.proformas.key, { salesOpportunityId: opportunityId }],
    params: { salesOpportunityId: opportunityId },
    queryOptions: {
      enabled: !USE_MOCK_PROFORMA && Boolean(opportunityId),
    },
  });

  return {
    ...query,
    proformas: USE_MOCK_PROFORMA
      ? [MOCK_PROFORMA]
      : (query.data?.data.items ?? []).map(toFollowUpProforma),
  };
}
