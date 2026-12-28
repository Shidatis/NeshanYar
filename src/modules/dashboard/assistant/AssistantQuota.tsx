export type AssistantQuotaData = {
  used: number;
  limit: number;
  remaining: number;
};

const tokens = new Intl.NumberFormat("en-US");

export default function AssistantQuota({
  quota,
}: {
  quota: AssistantQuotaData;
}) {
  return (
    <p className="body-xs text-font-neutral gap-x-12x mt-8x flex flex-wrap justify-center">
      {/* <span>
        مصرف {tokens.format(quota.used)} از {tokens.format(quota.limit)} توکن
      </span>
      <span>{tokens.format(quota.remaining)} توکن باقی‌مانده</span> */}
    </p>
  );
}
