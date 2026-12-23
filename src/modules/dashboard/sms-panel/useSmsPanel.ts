import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import { GetApi, SendApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import { api, type JSONValue } from "st/lib/api";
import type {
  SmsAudiencePreviewBody,
  SmsAudiencePreviewResponse,
  SmsOption,
  SmsOptionsResponse,
  SmsSummaryResponse,
} from "./smsCampaign.types";

const toComboOptions = (items: SmsOption[] = []): ComboOption[] =>
  items.map(({ key, label }) => ({ id: key, label }));

/** Groups, customer statuses and message tokens of the send form */
export function useSmsOptions() {
  const { data } = useApiQuery<SmsOptionsResponse>({
    url: GetApi.smsOptions.url,
    queryKey: GetApi.smsOptions.key,
  });
  const options = data?.data;

  return {
    groups: toComboOptions(options?.groups),
    customerStatuses: toComboOptions(options?.customerStatuses),
    tokens: options?.tokens ?? [],
  };
}

export function useSmsSummary() {
  const { data } = useApiQuery<SmsSummaryResponse>({
    url: GetApi.smsSummary.url,
    queryKey: GetApi.smsSummary.key,
  });
  return data?.data;
}

/**
 * Recipient count of an audience before sending (POST, but read like a query).
 * Pass `undefined` to skip, e.g. a manual group with nobody picked yet.
 */
export function useSmsAudiencePreview(audience?: SmsAudiencePreviewBody) {
  const { data } = useQuery({
    queryKey: [SendApi.smsCampaignPreview, audience],
    queryFn: () =>
      api<SmsAudiencePreviewResponse>(SendApi.smsCampaignPreview, {
        method: "POST",
        body: audience as JSONValue,
      }),
    enabled: Boolean(audience),
    // Keeps the last count on screen while the filters change
    placeholderData: keepPreviousData,
  });
  return audience ? data?.data : undefined;
}
