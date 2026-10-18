import Badge from "st/components/Badge";
import {
  SMS_CAMPAIGN_STATUS_META,
  type SmsCampaignStatus,
} from "./smsCampaign.types";

type Props = {
  status: SmsCampaignStatus;
  variant?: "outlined" | "filled";
  size?: "sm" | "md";
  className?: string;
};

const SmsCampaignStatusBadge = ({
  status,
  variant = "filled",
  size = "sm",
  className,
}: Props) => {
  const { label, color } = SMS_CAMPAIGN_STATUS_META[status];
  return (
    <Badge variant={variant} size={size} color={color} className={className}>
      {label}
    </Badge>
  );
};

export default SmsCampaignStatusBadge;
