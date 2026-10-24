import type {
  ProformaListItem,
  ProformaListResponse,
} from "@/modules/dashboard/performaInvoices/proforma.types";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import type { FollowUpProforma } from "./followUpModal.types";

// ASSUMPTION: the list has no "final" flag; an approved proforma counts as the final version.
const isFinalProforma = (item: ProformaListItem) => item.status === "approved";

/** The only place an API proforma is mapped to the modal's shape */
const toFollowUpProforma = (item: ProformaListItem): FollowUpProforma => ({
  id: item.id,
  code: item.code,
  codeLabel: item.codeLabel,
  title: item.title,
  customerName: item.customer?.fullName ?? "",
  customerPhone: item.customer?.primaryPhone ?? "",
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
      enabled: Boolean(opportunityId),
    },
  });

  return {
    ...query,
    proformas: (query.data?.data.items ?? []).map(toFollowUpProforma),
  };
}
