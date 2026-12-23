import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { GetApi, SendApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import { api, type JSONValue } from "st/lib/api";
import {
  toAdminGroupOptions,
  type AdminSmsAudiencePreviewResponse,
  type AdminSmsOptionsResponse,
  type AdminSmsSummaryResponse,
  type PreviewAdminSmsAudienceBody,
} from "./adminSmsCampaign.types";

export function useAdminSmsOptions() {
  const { data } = useApiQuery<AdminSmsOptionsResponse>({
    url: GetApi.adminSmsPanelOptions.url,
    queryKey: GetApi.adminSmsPanelOptions.key,
  });
  const options = data?.data;

  return {
    groups: toAdminGroupOptions(options?.groups),
    tokens: options?.tokens ?? [],
  };
}

export function useAdminSmsSummary() {
  const { data } = useApiQuery<AdminSmsSummaryResponse>({
    url: GetApi.adminSmsPanelSummary.url,
    queryKey: GetApi.adminSmsPanelSummary.key,
  });
  return data?.data;
}

/**
 * Recipient preview before sending (POST, read like a query).
 * Pass `undefined` to skip until a group is selected.
 */
export function useAdminSmsAudiencePreview(
  audience?: PreviewAdminSmsAudienceBody,
) {
  const { data } = useQuery({
    queryKey: [SendApi.adminSmsPanelCampaignPreview, audience],
    queryFn: () =>
      api<AdminSmsAudiencePreviewResponse>(
        SendApi.adminSmsPanelCampaignPreview,
        {
          method: "POST",
          body: audience as JSONValue,
        },
      ),
    enabled: Boolean(audience),
    placeholderData: keepPreviousData,
  });
  return audience ? data?.data : undefined;
}
